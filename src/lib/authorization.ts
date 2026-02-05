/**
 * Centralized Authorization Utilities
 * 
 * Provides consistent permission checking with deny-by-default pattern.
 * All authorization checks should go through these utilities.
 */

import { User } from '@supabase/supabase-js';

/**
 * Permission levels from least to most privileged
 */
export enum PermissionLevel {
    PUBLIC = 'public',           // No auth required
    AUTHENTICATED = 'authenticated', // Any logged-in user
    ADMIN = 'admin',             // Admin role required
}

/**
 * Authorization result with detailed information
 */
export interface AuthorizationResult {
    authorized: boolean;
    reason?: string;
    redirectTo?: string;
}

/**
 * User authorization context
 */
export interface AuthContext {
    user: User | null;
    isAdmin: boolean;
    loading: boolean;
}

/**
 * Checks if user meets the required permission level
 * Uses deny-by-default pattern: returns false unless explicitly authorized
 */
export const checkPermission = (
    context: AuthContext,
    requiredLevel: PermissionLevel
): AuthorizationResult => {
    // Deny-by-default: if loading, deny access (fail closed)
    if (context.loading) {
        return {
            authorized: false,
            reason: 'Authorization check in progress',
        };
    }

    switch (requiredLevel) {
        case PermissionLevel.PUBLIC:
            return { authorized: true };

        case PermissionLevel.AUTHENTICATED:
            if (!context.user) {
                return {
                    authorized: false,
                    reason: 'Authentication required',
                    redirectTo: '/admin/login',
                };
            }
            return { authorized: true };

        case PermissionLevel.ADMIN:
            if (!context.user) {
                return {
                    authorized: false,
                    reason: 'Authentication required',
                    redirectTo: '/admin/login',
                };
            }
            if (!context.isAdmin) {
                return {
                    authorized: false,
                    reason: 'Admin access required',
                    redirectTo: '/',
                };
            }
            return { authorized: true };

        default:
            // Deny-by-default for unknown permission levels
            return {
                authorized: false,
                reason: 'Unknown permission level',
            };
    }
};

/**
 * Quick check helpers for common cases
 */
export const isAuthenticated = (context: AuthContext): boolean => {
    return !context.loading && context.user !== null;
};

export const isAdmin = (context: AuthContext): boolean => {
    return !context.loading && context.user !== null && context.isAdmin;
};

/**
 * Returns appropriate redirect path for unauthorized access
 */
export const getUnauthorizedRedirect = (
    context: AuthContext,
    requiredLevel: PermissionLevel
): string => {
    const result = checkPermission(context, requiredLevel);
    return result.redirectTo ?? '/';
};
