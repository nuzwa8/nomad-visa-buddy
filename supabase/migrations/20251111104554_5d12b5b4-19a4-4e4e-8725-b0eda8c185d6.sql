-- Remove public read access from user_roles table
-- This prevents attackers from enumerating admin accounts

-- Drop the public read policy if it exists
DROP POLICY IF EXISTS "Public read access" ON public.user_roles;

-- Ensure only the admin-restricted policy remains
-- The existing "Admins can view all roles" policy is correct and should remain