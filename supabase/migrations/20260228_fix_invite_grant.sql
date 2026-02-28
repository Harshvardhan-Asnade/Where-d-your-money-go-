-- ============================================================
-- FIX: Re-create send_connection_invite and add missing GRANT
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/gciftktyzxvtrzpqjgul/sql/new
-- ============================================================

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

  SELECT id INTO v_receiver_id
  FROM public.profiles
  WHERE username = target_username;

  IF v_receiver_id IS NULL THEN RAISE EXCEPTION 'User not found'; END IF;
  IF v_receiver_id = v_sender_id THEN RAISE EXCEPTION 'Cannot invite yourself'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.person_connections
    WHERE (user_id = v_sender_id AND connected_user_id = v_receiver_id)
       OR (user_id = v_receiver_id AND connected_user_id = v_sender_id)
  ) THEN RAISE EXCEPTION 'Already connected'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.connection_invites
    WHERE sender_id = v_sender_id AND receiver_id = v_receiver_id AND status = 'pending'
  ) THEN RAISE EXCEPTION 'Invite already pending'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.connection_invites
    WHERE sender_id = v_receiver_id AND receiver_id = v_sender_id AND status = 'pending'
  ) THEN RAISE EXCEPTION 'This user has already invited you. Check your pending invites.'; END IF;

  INSERT INTO public.connection_invites (sender_id, receiver_id, status)
  VALUES (v_sender_id, v_receiver_id, 'pending')
  RETURNING id INTO v_invite_id;

  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_receiver_id,
    'connection_invite',
    'New Connection Invite',
    'Someone wants to connect with you.',
    jsonb_build_object('invite_id', v_invite_id, 'sender_id', v_sender_id)
  );

  RETURN v_invite_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.send_connection_invite(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.send_connection_invite(text) FROM public;
GRANT EXECUTE ON FUNCTION public.send_connection_invite(text) TO authenticated;
