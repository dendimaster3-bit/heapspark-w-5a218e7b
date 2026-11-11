-- Fix Cloud security advisor finding: has_role was SECURITY DEFINER with
-- EXECUTE granted to anon + authenticated, letting any caller enumerate
-- admin users by bypassing RLS. has_role is NOT referenced by any RLS
-- policy (verified); it is only called server-side for self-admin checks,
-- always passing the caller's own verified userId. Switch to SECURITY
-- INVOKER so the function runs as the caller: service_role still bypasses
-- RLS (admin checks keep working), and authenticated/anon are constrained
-- by the user_roles self-read RLS policy (auth.uid() = user_id), so a
-- caller can only confirm their own role, not anyone else's.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
$$;

-- Re-grant EXECUTE to the roles that legitimately call it server-side.
-- (anon kept for parity with the original grant; under SECURITY INVOKER it
--  can only read its own user_roles row via RLS, which is empty for anon.)
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon, service_role;