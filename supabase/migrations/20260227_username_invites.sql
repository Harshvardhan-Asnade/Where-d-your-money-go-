-- 1. Add column (nullable initially)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text;

-- 2. Backfill existing users
-- Extracts alphanumeric characters from email prefix, takes first 15 chars, and appends 4 chars of user ID.
UPDATE public.profiles
SET username = (
  SUBSTRING(LOWER(REGEXP_REPLACE(SPLIT_PART(email, '@', 1), '[^a-zA-Z0-9]', '', 'g')), 1, 15)
  || '_' || SUBSTRING(REPLACE(id::text, '-', ''), 1, 4)
)
WHERE username IS NULL;

-- 3. Enforce constraints
ALTER TABLE public.profiles ALTER COLUMN username SET NOT NULL;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS username_length;
ALTER TABLE public.profiles ADD CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 20);
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS username_format;
ALTER TABLE public.profiles ADD CONSTRAINT username_format CHECK (username ~ '^[a-z0-9_]+$');
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_username_key;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_username_key UNIQUE (username);

-- 4. Index for fast lookup by username
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- 5. Drop old RPC (optional but good for cleanup)
DROP FUNCTION IF EXISTS public.send_connection_invite(text);

-- 6. Create new RPC for username-based invites
CREATE OR REPLACE FUNCTION public.send_connection_invite(target_username text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender_id uuid;
  v_receiver_id uuid;
  v_invite_id uuid;
BEGIN
  v_sender_id := auth.uid();
  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Find receiver by exact username (already lowercase enforced by constraint)
  SELECT id INTO v_receiver_id
  FROM public.profiles
  WHERE username = target_username;

  IF v_receiver_id IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  IF v_receiver_id = v_sender_id THEN
    RAISE EXCEPTION 'Cannot invite yourself';
  END IF;

  -- Check existing connections
  IF EXISTS (
    SELECT 1 FROM public.person_connections
    WHERE (user_id = v_sender_id AND connected_user_id = v_receiver_id)
       OR (user_id = v_receiver_id AND connected_user_id = v_sender_id)
  ) THEN
    RAISE EXCEPTION 'Already connected';
  END IF;

  -- Check pending invites from sender
  IF EXISTS (
    SELECT 1 FROM public.connection_invites
    WHERE sender_id = v_sender_id AND receiver_id = v_receiver_id AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'Invite already pending';
  END IF;

  -- Check if there's a pending invite in the opposite direction
  IF EXISTS (
    SELECT 1 FROM public.connection_invites
    WHERE sender_id = v_receiver_id AND receiver_id = v_sender_id AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'This user has already invited you. Please check your pending invites.';
  END IF;

  -- Insert invite
  INSERT INTO public.connection_invites (sender_id, receiver_id, status)
  VALUES (v_sender_id, v_receiver_id, 'pending')
  RETURNING id INTO v_invite_id;

  -- Create notification for receiver
  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_receiver_id,
    'CONNECTION_INVITE',
    'New Connection Invite',
    'Someone wants to connect with you.',
    jsonb_build_object('invite_id', v_invite_id, 'sender_id', v_sender_id)
  );

  RETURN v_invite_id;
END;
$$;
