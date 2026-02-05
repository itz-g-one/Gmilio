-- Add restrictive DELETE policies to tables missing them

-- For profiles table - users cannot delete their own profiles (prevents accidental data loss)
CREATE POLICY "No user profile deletion"
ON public.profiles
FOR DELETE
TO authenticated
USING (false);

-- For email_usage table - no public deletions
CREATE POLICY "No public delete access"
ON public.email_usage
FOR DELETE
TO authenticated
USING (false);