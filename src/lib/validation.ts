/**
 * Input Validation Utilities
 * 
 * Provides sanitization and validation for user inputs.
 * All user input should be validated before use.
 */

/**
 * Password requirements for strong passwords
 */
export const PASSWORD_REQUIREMENTS = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: false, // Optional for better UX
};

export const PASSWORD_REQUIREMENTS_MESSAGE =
    'Password must be at least 8 characters with uppercase, lowercase, and a number.';

/**
 * Validates password strength
 */
export interface PasswordValidationResult {
    valid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong';
}

export const validatePasswordStrength = (password: string): PasswordValidationResult => {
    const errors: string[] = [];

    if (password.length < PASSWORD_REQUIREMENTS.minLength) {
        errors.push(`Must be at least ${PASSWORD_REQUIREMENTS.minLength} characters`);
    }

    if (PASSWORD_REQUIREMENTS.requireUppercase && !/[A-Z]/.test(password)) {
        errors.push('Must contain an uppercase letter');
    }

    if (PASSWORD_REQUIREMENTS.requireLowercase && !/[a-z]/.test(password)) {
        errors.push('Must contain a lowercase letter');
    }

    if (PASSWORD_REQUIREMENTS.requireNumber && !/[0-9]/.test(password)) {
        errors.push('Must contain a number');
    }

    if (PASSWORD_REQUIREMENTS.requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Must contain a special character');
    }

    // Calculate strength
    let strength: 'weak' | 'medium' | 'strong' = 'weak';
    const checks = [
        password.length >= 8,
        password.length >= 12,
        /[A-Z]/.test(password),
        /[a-z]/.test(password),
        /[0-9]/.test(password),
        /[!@#$%^&*(),.?":{}|<>]/.test(password),
    ];
    const passedChecks = checks.filter(Boolean).length;

    if (passedChecks >= 5) strength = 'strong';
    else if (passedChecks >= 3) strength = 'medium';

    return {
        valid: errors.length === 0,
        errors,
        strength,
    };
};

/**
 * Email validation regex (RFC 5322 simplified)
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and sanitizes email input
 */
export interface EmailValidationResult {
    valid: boolean;
    sanitized: string;
    error?: string;
}

export const validateEmail = (email: string): EmailValidationResult => {
    // Trim and lowercase
    const sanitized = email.trim().toLowerCase();

    if (!sanitized) {
        return { valid: false, sanitized, error: 'Email is required' };
    }

    if (sanitized.length > 254) {
        return { valid: false, sanitized, error: 'Email is too long' };
    }

    if (!EMAIL_REGEX.test(sanitized)) {
        return { valid: false, sanitized, error: 'Please enter a valid email address' };
    }

    return { valid: true, sanitized };
};

/**
 * Sanitizes text input to prevent injection attacks
 * - Trims whitespace
 * - Limits length
 * - Removes control characters
 */
export interface TextSanitizeOptions {
    maxLength?: number;
    allowNewlines?: boolean;
}

export const sanitizeText = (
    text: string,
    options: TextSanitizeOptions = {}
): string => {
    const { maxLength = 1000, allowNewlines = true } = options;

    let sanitized = text.trim();

    // Remove control characters (except newlines if allowed)
    if (allowNewlines) {
        sanitized = sanitized.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '');
    } else {
        sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ');
    }

    // Limit length
    if (sanitized.length > maxLength) {
        sanitized = sanitized.substring(0, maxLength);
    }

    return sanitized;
};

/**
 * Validates that a string is not empty after sanitization
 */
export const isNonEmpty = (value: string): boolean => {
    return sanitizeText(value).length > 0;
};
