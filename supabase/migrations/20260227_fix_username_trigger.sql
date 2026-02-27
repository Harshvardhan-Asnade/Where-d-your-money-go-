-- ============================================================
-- USERNAME FIX: Run this in your Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- ============================================================

-- ===========================================================================
-- STEP 1: Add the username column (this was missing before!)
-- ===========================================================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text;

-- ===========================================================================
-- STEP 2: Fix the trigger so new sign-ups get a username auto-generated
-- ===========================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $func$
DECLARE
  v_username text;
  v_base text;
  v_suffix text;
  v_candidate text;
  v_counter int := 0;
BEGIN
  -- Use username from metadata if provided (email sign-up form)
  v_username := LOWER(TRIM(new.raw_user_meta_data->>'username'));

  -- Otherwise auto-generate from email prefix (e.g. Google sign-in)
  IF v_username IS NULL OR v_username = '' THEN
    v_base := LOWER(REGEXP_REPLACE(SPLIT_PART(new.email, '@', 1), '[^a-z0-9_]', '', 'g'));
    v_base := SUBSTRING(v_base, 1, 14);
    v_suffix := SUBSTRING(REPLACE(new.id::text, '-', ''), 1, 5);
    v_username := v_base || '_' || v_suffix;
  END IF;

  -- Clamp to 20 chars max
  v_username := SUBSTRING(v_username, 1, 20);

  -- Pad to 3 chars min if needed
  IF LENGTH(v_username) < 3 THEN
    v_username := v_username || SUBSTRING(REPLACE(new.id::text, '-', ''), 1, 5);
  END IF;

  -- Make unique by appending a counter if there's a collision
  v_candidate := v_username;
  LOOP
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE username = v_candidate);
    v_counter := v_counter + 1;
    v_candidate := SUBSTRING(v_username, 1, 17) || '_' || v_counter::text;
  END LOOP;

  INSERT INTO public.profiles (id, email, full_name, avatar_url, username)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    v_candidate
  );

  RETURN new;
END;
$func$;

-- Re-create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ===========================================================================
-- STEP 3: Backfill existing users who have NULL username
-- ===========================================================================
DO $$
DECLARE
  rec RECORD;
  v_base text;
  v_suffix text;
  v_candidate text;
  v_counter int;
BEGIN
  FOR rec IN (SELECT id, email FROM public.profiles WHERE username IS NULL OR username = '') LOOP
    v_counter := 0;
    v_base := LOWER(REGEXP_REPLACE(SPLIT_PART(COALESCE(rec.email, ''), '@', 1), '[^a-z0-9_]', '', 'g'));
    v_base := SUBSTRING(v_base, 1, 14);
    v_suffix := SUBSTRING(REPLACE(rec.id::text, '-', ''), 1, 5);
    v_candidate := v_base || '_' || v_suffix;

    LOOP
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE username = v_candidate AND id != rec.id);
      v_counter := v_counter + 1;
      v_candidate := SUBSTRING(v_base || '_' || v_suffix, 1, 17) || v_counter::text;
    END LOOP;

    UPDATE public.profiles SET username = v_candidate WHERE id = rec.id;
  END LOOP;
END;
$$;

-- ===========================================================================
-- STEP 4: Add constraints and index
-- ===========================================================================
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS username_length;
ALTER TABLE public.profiles ADD CONSTRAINT username_length
  CHECK (char_length(username) >= 3 AND char_length(username) <= 20);

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS username_format;
ALTER TABLE public.profiles ADD CONSTRAINT username_format
  CHECK (username ~ '^[a-z0-9_]+$');

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_username_key;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_username_key UNIQUE (username);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- ============================================================
-- Verify: Run this query to check results
-- SELECT id, email, username FROM public.profiles;
-- ============================================================
