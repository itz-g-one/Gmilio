/**
 * Centralized Error Handling Utilities
 * 
 * Provides secure error handling that:
 * - Never exposes internal error details to users
 * - Logs detailed errors to console in development only
 * - Returns user-friendly, generic error messages
 */

// Generic user-facing error messages
export const ERROR_MESSAGES = {
    AUTHENTICATION_FAILED: 'Authentication failed. Please check your credentials.',
    UNAUTHORIZED: 'You do not have permission to access this resource.',
    NOT_FOUND: 'The requested resource was not found.',
    NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
    SERVER_ERROR: 'Something went wrong. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
    RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
    UNKNOWN: 'An unexpected error occurred. Please try again.',
} as const;

export type ErrorCode = keyof typeof ERROR_MESSAGES;

/**
 * Determines if we're in development mode
 */
const isDevelopment = (): boolean => {
    return import.meta.env.DEV === true;
};

/**
 * Logs error details only in development mode
 * In production, sensitive error information is not logged to console
 */
export const logError = (context: string, error: unknown): void => {
    if (isDevelopment()) {
        console.error(`[${context}]`, error);
    }
    // In production, you might want to send to error monitoring service
    // e.g., Sentry, LogRocket, etc.
};

/**
 * Maps Supabase/API error codes to user-friendly messages
 */
const mapErrorCode = (error: unknown): ErrorCode => {
    if (!error || typeof error !== 'object') {
        return 'UNKNOWN';
    }

    const err = error as { code?: string; status?: number; message?: string };

    // Supabase auth error codes
    if (err.code) {
        switch (err.code) {
            case 'invalid_credentials':
            case 'invalid_grant':
                return 'AUTHENTICATION_FAILED';
            case 'user_not_found':
            case 'email_not_confirmed':
                return 'AUTHENTICATION_FAILED';
            case 'rate_limit_exceeded':
                return 'RATE_LIMITED';
            case '42501': // Postgres permission denied
            case 'PGRST301': // JWT expired
                return 'UNAUTHORIZED';
            case 'PGRST116': // No rows found
                return 'NOT_FOUND';
            default:
                break;
        }
    }

    // HTTP status code mapping
    if (err.status) {
        switch (err.status) {
            case 401:
                return 'SESSION_EXPIRED';
            case 403:
                return 'UNAUTHORIZED';
            case 404:
                return 'NOT_FOUND';
            case 422:
                return 'VALIDATION_ERROR';
            case 429:
                return 'RATE_LIMITED';
            case 500:
            case 502:
            case 503:
                return 'SERVER_ERROR';
            default:
                break;
        }
    }

    // Network errors
    if (err.message?.includes('fetch') || err.message?.includes('network')) {
        return 'NETWORK_ERROR';
    }

    return 'UNKNOWN';
};

/**
 * Sanitizes an error and returns a user-safe message
 * NEVER returns the raw error message to prevent information leakage
 */
export const getSafeErrorMessage = (error: unknown): string => {
    const code = mapErrorCode(error);
    return ERROR_MESSAGES[code];
};

/**
 * Creates a standardized error response object
 */
export interface SafeError {
    message: string;
    code: ErrorCode;
    retry: boolean;
}

export const createSafeError = (error: unknown): SafeError => {
    const code = mapErrorCode(error);
    const retryableCodes: ErrorCode[] = ['NETWORK_ERROR', 'SERVER_ERROR', 'RATE_LIMITED'];

    return {
        message: ERROR_MESSAGES[code],
        code,
        retry: retryableCodes.includes(code),
    };
};

/**
 * Handles an error with logging and returns safe message
 */
export const handleError = (context: string, error: unknown): string => {
    logError(context, error);
    return getSafeErrorMessage(error);
};
