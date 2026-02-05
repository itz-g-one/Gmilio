-- Add restrictive INSERT policy - only service role can insert (no direct user inserts)
CREATE POLICY "No public insert access to user_roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (false);

-- Add restrictive UPDATE policy - users cannot modify roles
CREATE POLICY "No public update access to user_roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (false);

-- Add restrictive DELETE policy - users cannot delete roles
CREATE POLICY "No public delete access to user_roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (false);