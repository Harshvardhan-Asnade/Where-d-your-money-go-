-- ============================================================
-- GRANT FIX: Ensure send_connection_invite is callable by authenticated users.
-- 
-- The 20260227_username_invites.sql migration re-creates this function but
-- forgets to GRANT EXECUTE. This migration re-adds the grant to make it
-- idempotent and safe to run at any time.
-- ============================================================

REVOKE EXECUTE ON FUNCTION public.send_connection_invite(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.send_connection_invite(text) TO authenticated;
