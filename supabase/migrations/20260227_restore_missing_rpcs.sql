-- ============================================================
-- RPC RESTORATION: Run this in your Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- ============================================================

-- 1. send_connection_invite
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

  -- Find receiver by exact username
  SELECT id INTO v_receiver_id
  FROM public.profiles
  WHERE username = LOWER(target_username);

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

  -- Check pending invites
  IF EXISTS (
    SELECT 1 FROM public.connection_invites
    WHERE sender_id = v_sender_id AND receiver_id = v_receiver_id AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'Invite already pending';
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

-- 2. respond_connection_invite
CREATE OR REPLACE FUNCTION public.respond_connection_invite(p_invite_id uuid, p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite record;
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  SELECT * INTO v_invite
  FROM public.connection_invites
  WHERE id = p_invite_id AND receiver_id = v_user_id;

  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invite not found or not yours';
  END IF;

  IF v_invite.status != 'pending' THEN
    RAISE EXCEPTION 'Invite already processed';
  END IF;

  IF p_action = 'accepted' THEN
    UPDATE public.connection_invites SET status = 'accepted', updated_at = now() WHERE id = p_invite_id;

    -- Create bidirectional connection
    INSERT INTO public.person_connections (user_id, connected_user_id)
    VALUES (v_invite.sender_id, v_invite.receiver_id),
           (v_invite.receiver_id, v_invite.sender_id)
    ON CONFLICT DO NOTHING;

    -- Notify sender
    INSERT INTO public.notifications (user_id, type, title, body, data)
    VALUES (
      v_invite.sender_id,
      'INVITE_ACCEPTED',
      'Invite Accepted',
      'Your connection invite has been accepted!',
      jsonb_build_object('responder_id', v_user_id)
    );
  ELSE
    UPDATE public.connection_invites SET status = 'rejected', updated_at = now() WHERE id = p_invite_id;
  END IF;
END;
$$;

-- 3. mark_notifications_read
CREATE OR REPLACE FUNCTION public.mark_notifications_read(p_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.notifications
  SET is_read = true
  WHERE id = ANY(p_ids) AND user_id = auth.uid();
END;
$$;

-- 4. mark_all_notifications_read
CREATE OR REPLACE FUNCTION public.mark_all_notifications_read()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.notifications
  SET is_read = true
  WHERE user_id = auth.uid() AND is_read = false;
END;
$$;

-- 5. get_or_create_chat_thread
CREATE OR REPLACE FUNCTION public.get_or_create_chat_thread(p_peer_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_thread_id uuid;
  v_user_a uuid;
  v_user_b uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  v_user_a := LEAST(v_user_id, p_peer_user_id);
  v_user_b := GREATEST(v_user_id, p_peer_user_id);

  SELECT id INTO v_thread_id
  FROM public.chat_threads
  WHERE (user_a = v_user_a AND user_b = v_user_b);

  IF v_thread_id IS NULL THEN
    INSERT INTO public.chat_threads (user_a, user_b)
    VALUES (v_user_a, v_user_b)
    RETURNING id INTO v_thread_id;
  END IF;

  RETURN v_thread_id;
END;
$$;

-- 6. send_chat_message
CREATE OR REPLACE FUNCTION public.send_chat_message(p_thread_id uuid, p_body text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_msg_id uuid;
  v_receiver_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  -- Check if user belongs to thread
  IF NOT EXISTS (
    SELECT 1 FROM public.chat_threads
    WHERE id = p_thread_id AND (user_a = v_user_id OR user_b = v_user_id)
  ) THEN
    RAISE EXCEPTION 'Not part of this thread';
  END IF;

  INSERT INTO public.chat_messages (thread_id, sender_id, body)
  VALUES (p_thread_id, v_user_id, p_body)
  RETURNING id INTO v_msg_id;

  UPDATE public.chat_threads
  SET last_message_at = now()
  WHERE id = p_thread_id;

  -- Create notification for receiver
  SELECT CASE WHEN user_a = v_user_id THEN user_b ELSE user_a END INTO v_receiver_id
  FROM public.chat_threads WHERE id = p_thread_id;

  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_receiver_id,
    'CHAT_MESSAGE',
    'New Message',
    SUBSTRING(p_body, 1, 50),
    jsonb_build_object('thread_id', p_thread_id, 'sender_id', v_user_id)
  );

  RETURN v_msg_id;
END;
$$;

-- 7. mark_chat_thread_read
CREATE OR REPLACE FUNCTION public.mark_chat_thread_read(p_thread_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.chat_thread_reads (thread_id, user_id, last_read_at)
  VALUES (p_thread_id, auth.uid(), now())
  ON CONFLICT (thread_id, user_id)
  DO UPDATE SET last_read_at = now();
END;
$$;

-- 8. create_loan_request
CREATE OR REPLACE FUNCTION public.create_loan_request(p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator_id uuid;
  v_loan_id uuid;
BEGIN
  v_creator_id := auth.uid();
  
  INSERT INTO public.loan_requests (
    creator_id,
    counterparty_id,
    amount,
    direction,
    note,
    due_date,
    reminder_offsets,
    status,
    outstanding
  )
  VALUES (
    v_creator_id,
    (p_payload->>'counterparty_id')::uuid,
    (p_payload->>'amount')::numeric,
    p_payload->>'direction',
    p_payload->>'note',
    (p_payload->>'due_date')::date,
    COALESCE((p_payload->'reminder_offsets')::integer[], ARRAY[]::integer[]),
    'pending',
    (p_payload->>'amount')::numeric
  )
  RETURNING id INTO v_loan_id;

  -- Notify counterparty
  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    (p_payload->>'counterparty_id')::uuid,
    'LOAN_REQUEST',
    'New Loan Request',
    'You have a new loan request for ' || (p_payload->>'amount'),
    jsonb_build_object('loan_id', v_loan_id, 'creator_id', v_creator_id)
  );

  RETURN v_loan_id;
END;
$$;

-- 9. respond_loan_request
CREATE OR REPLACE FUNCTION public.respond_loan_request(p_loan_id uuid, p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_loan record;
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  SELECT * INTO v_loan
  FROM public.loan_requests
  WHERE id = p_loan_id AND counterparty_id = v_user_id;

  IF v_loan IS NULL THEN
    RAISE EXCEPTION 'Loan request not found';
  END IF;

  IF v_loan.status != 'pending' THEN
    RAISE EXCEPTION 'Loan already processed';
  END IF;

  IF p_action = 'accepted' THEN
    UPDATE public.loan_requests SET status = 'accepted', updated_at = now() WHERE id = p_loan_id;
  ELSE
    UPDATE public.loan_requests SET status = 'rejected', updated_at = now() WHERE id = p_loan_id;
  END IF;

  -- Notify creator
  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_loan.creator_id,
    CASE WHEN p_action = 'accepted' THEN 'LOAN_ACCEPTED' ELSE 'LOAN_REJECTED' END,
    'Loan Request ' || INITCAP(p_action),
    'Your loan request has been ' || p_action,
    jsonb_build_object('loan_id', p_loan_id, 'responder_id', v_user_id)
  );
END;
$$;

-- 10. request_repayment
CREATE OR REPLACE FUNCTION public.request_repayment(p_loan_id uuid, p_amount numeric, p_note text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_requester_id uuid;
  v_repayment_id uuid;
  v_receiver_id uuid;
  v_loan record;
BEGIN
  v_requester_id := auth.uid();
  
  SELECT * INTO v_loan FROM public.loan_requests WHERE id = p_loan_id;
  IF v_loan IS NULL THEN RAISE EXCEPTION 'Loan not found'; END IF;
  
  -- Determine who gets notified
  v_receiver_id := CASE WHEN v_loan.creator_id = v_requester_id THEN v_loan.counterparty_id ELSE v_loan.creator_id END;

  INSERT INTO public.loan_repayment_requests (loan_id, requester_id, amount, note, status)
  VALUES (p_loan_id, v_requester_id, p_amount, p_note, 'pending')
  RETURNING id INTO v_repayment_id;

  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_receiver_id,
    'REPAYMENT_REQUEST',
    'Repayment Request',
    'New repayment request for ' || p_amount,
    jsonb_build_object('repayment_id', v_repayment_id, 'loan_id', p_loan_id)
  );

  RETURN v_repayment_id;
END;
$$;

-- 11. review_repayment
CREATE OR REPLACE FUNCTION public.review_repayment(p_repayment_id uuid, p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_repayment record;
  v_user_id uuid;
  v_loan record;
BEGIN
  v_user_id := auth.uid();
  
  SELECT r.*, l.creator_id, l.counterparty_id 
  INTO v_repayment
  FROM public.loan_repayment_requests r
  JOIN public.loan_requests l ON r.loan_id = l.id
  WHERE r.id = p_repayment_id;

  -- Only the other party can review
  IF v_repayment.requester_id = v_user_id THEN
    RAISE EXCEPTION 'Cannot review your own request';
  END IF;

  IF p_action = 'approved' THEN
    UPDATE public.loan_repayment_requests SET status = 'approved', updated_at = now() WHERE id = p_repayment_id;
    -- Deduct from outstanding
    UPDATE public.loan_requests 
    SET outstanding = GREATEST(0, outstanding - v_repayment.amount),
        updated_at = now()
    WHERE id = v_repayment.loan_id;
  ELSE
    UPDATE public.loan_repayment_requests SET status = 'rejected', updated_at = now() WHERE id = p_repayment_id;
  END IF;

  -- Notify requester
  INSERT INTO public.notifications (user_id, type, title, body, data)
  VALUES (
    v_repayment.requester_id,
    'REPAYMENT_REVIEWED',
    'Repayment ' || INITCAP(p_action),
    'Your repayment request was ' || p_action,
    jsonb_build_object('repayment_id', p_repayment_id, 'status', p_action)
  );
END;
$$;

-- ============================================================
-- GRANT EXECUTE to authenticated users
-- Without this, SECURITY DEFINER functions don't receive the
-- user JWT, causing auth.uid() to return NULL.
-- ============================================================
REVOKE EXECUTE ON FUNCTION public.send_connection_invite(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.send_connection_invite(text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.respond_connection_invite(uuid, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.respond_connection_invite(uuid, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.mark_notifications_read(uuid[]) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.mark_notifications_read(uuid[]) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.mark_all_notifications_read() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.mark_all_notifications_read() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.get_or_create_chat_thread(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.get_or_create_chat_thread(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.send_chat_message(uuid, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.send_chat_message(uuid, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.mark_chat_thread_read(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.mark_chat_thread_read(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.create_loan_request(jsonb) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.create_loan_request(jsonb) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.respond_loan_request(uuid, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.respond_loan_request(uuid, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.request_repayment(uuid, numeric, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.request_repayment(uuid, numeric, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.review_repayment(uuid, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.review_repayment(uuid, text) TO authenticated;
