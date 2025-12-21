-- Remove public read access from verification table
DROP POLICY IF EXISTS "Public read access " ON public.verification;

-- Create admin-only read policy for verification table
CREATE POLICY "Admins can read verification"
ON public.verification
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Remove public read access from updates_log table
DROP POLICY IF EXISTS "Public read access " ON public.updates_log;

-- Create admin-only read policy for updates_log table
CREATE POLICY "Admins can read updates_log"
ON public.updates_log
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));