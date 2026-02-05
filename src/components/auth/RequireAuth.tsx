import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { checkPermission, PermissionLevel } from '@/lib/authorization';

interface RequireAuthProps {
    children: React.ReactNode;
    redirectTo?: string;
}

/**
 * RequireAuth Component
 * 
 * Blocks rendering until authentication is confirmed.
 * Implements deny-by-default pattern - content is NOT rendered until
 * authorization is explicitly verified.
 * 
 * Usage:
 * <RequireAuth>
 *   <ProtectedPage />
 * </RequireAuth>
 */
export const RequireAuth: React.FC<RequireAuthProps> = ({
    children,
    redirectTo = '/admin/login',
}) => {
    const { user, isAdmin, loading } = useAuth();
    const location = useLocation();

    // Deny-by-default: show loading while checking auth
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
        );
    }

    // Check authorization
    const authResult = checkPermission(
        { user, isAdmin, loading },
        PermissionLevel.AUTHENTICATED
    );

    // Deny access - redirect to login
    if (!authResult.authorized) {
        // Preserve the attempted URL for redirect after login
        return <Navigate to={authResult.redirectTo ?? redirectTo} state={{ from: location }} replace />;
    }

    // Authorization confirmed - render children
    return <>{children}</>;
};

export default RequireAuth;
