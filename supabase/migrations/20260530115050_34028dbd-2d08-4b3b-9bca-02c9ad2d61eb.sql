-- 1. Restrict driver SELECT: drop the over-permissive policy
DROP POLICY IF EXISTS "Authed view drivers" ON public.drivers;

-- Drivers can view only their own record (admins covered by "Admins manage drivers")
CREATE POLICY "Drivers view own record"
ON public.drivers
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2. Harden self-update so a driver cannot reassign their row to another user
DROP POLICY IF EXISTS "Drivers self update" ON public.drivers;

CREATE POLICY "Drivers self update"
ON public.drivers
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);