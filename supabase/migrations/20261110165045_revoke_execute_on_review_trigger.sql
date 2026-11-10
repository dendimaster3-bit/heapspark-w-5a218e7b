-- Review trigger functions are invoked only by triggers (server-side),
-- never via the REST RPC API. Revoke EXECUTE from anon and authenticated
-- to close the public RPC surface flagged by the security advisor.
REVOKE EXECUTE ON FUNCTION public.update_business_rating() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_review_body() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_review_report() FROM anon, authenticated;