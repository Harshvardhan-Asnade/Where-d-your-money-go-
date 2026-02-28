CREATE OR REPLACE FUNCTION get_chat_thread_metadata(query_user_id uuid)
RETURNS TABLE (
  thread_id uuid,
  unread_count bigint,
  last_message text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.id as thread_id,
    (SELECT COUNT(*) FROM chat_messages m 
     WHERE m.thread_id = t.id 
       AND m.sender_id != query_user_id
       AND m.created_at > COALESCE((SELECT last_read_at FROM chat_thread_reads r WHERE r.thread_id = t.id AND r.user_id = query_user_id), '1970-01-01'::timestamptz)
    ) as unread_count,
    (SELECT body FROM chat_messages m
     WHERE m.thread_id = t.id
     ORDER BY m.created_at DESC
     LIMIT 1) as last_message
  FROM chat_threads t
  WHERE t.user_a = query_user_id OR t.user_b = query_user_id;
END;
$$;
