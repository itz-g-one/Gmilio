-- Migration: Set up first admin user
-- This assigns the admin role to the specified user ID

INSERT INTO public.user_roles (user_id, role)
VALUES ('d589a667-5daf-452c-a43c-79c054b75899', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
