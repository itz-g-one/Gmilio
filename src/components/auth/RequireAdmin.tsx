import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { checkPermission, PermissionLevel } from '@/lib/authorization';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldX } from 'lucide-react';

interface RequireAdminProps {
    children: React.ReactNode;
    showAccessDenied?: boolean;
}

/**
 * RequireAdmin Component
 * 
 * Blocks rendering until admin authorization is confirmed.
 * Implements deny-by-default pattern - content is NOT rendered until
 * admin role is explicitly verified.
 * 
 * Usage:
 * <RequireAdmin>
 *   <AdminOnlyPage />
 * </RequireAdmin>
 */
export const RequireAdmin: React.FC<RequireAdminProps> = ({
    children,
    showAccessDenied = true,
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

    // Check admin authorization
    const authResult = checkPermission(
        { user, isAdmin, loading },
        PermissionLevel.ADMIN
    );

    // Not logged in - redirect to login
    if (!user) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    // Logged in but not admin - show access denied or redirect
    if (!authResult.authorized) {
        if (showAccessDenied) {
            return (
                <div className="min-h-screen flex items-center justify-center p-4">
                    <Card className="w-full max-w-md">
                        <CardHeader className="text-center">
                            <div className="flex justify-center mb-4">
                                <ShieldX className="h-16 w-16 text-destructive" />
                            </div>
                            <CardTitle className="text-2xl">Access Denied</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-4">
                            <p className="text-muted-foreground">
                                You do not have permission to access this area.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                If you believe this is a mistake, please contact an administrator.
                            </p>
                            <Button
                                variant="outline"
                                onClick={() => window.location.href = '/'}
                                className="w-full"
                            >
                                Return to Home
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            );
        }
        return <Navigate to={authResult.redirectTo ?? '/'} replace />;
    }

    // Admin authorization confirmed - render children
    return <>{children}</>;
};

export default RequireAdmin;
