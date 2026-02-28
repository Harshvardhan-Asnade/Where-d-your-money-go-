/**
 * Central Supabase error mapping.
 * Translates Postgres/Supabase error codes into user-friendly messages.
 */

interface SupabaseErrorLike {
    code?: string;
    message?: string;
    details?: string;
    hint?: string;
}

/** Postgres/PostgREST error code → friendly message map */
const PG_ERROR_MAP: Record<string, string> = {
    // --- Auth ---
    'invalid_credentials': 'Invalid email or password. Please try again.',
    'email_exists': 'An account with this email already exists.',
    'pgrst116': 'Record not found.',
    // --- Constraint violations ---
    '23505': 'This record already exists (duplicate).',
    '23503': 'This action references a record that no longer exists.',
    '23502': 'A required field is missing.',
    '23514': 'The value is outside the allowed range.',
    // --- RLS ---
    '42501': 'You do not have permission to perform this action.',
    // --- Network / infra ---
    'PGRST001': 'Database connection failed. Please check your connection.',
    'PGRST200': 'Could not find the requested resource.',
    'PGRST301': 'JWT expired — please sign in again.',
    // --- Rate limiting ---
    '429': 'Too many requests. Please slow down and try again.',
};

/**
 * Maps a Supabase/Postgres error to a friendly user-facing message.
 * Falls back to the raw message or a sensible default.
 */
export const mapSupabaseError = (
    error: unknown,
    fallback = 'Something went wrong. Please try again.',
): string => {
    if (!error || typeof error !== 'object') {
        return typeof error === 'string' && error ? error : fallback;
    }

    const err = error as SupabaseErrorLike;

    // Check known code first
    if (err.code && PG_ERROR_MAP[err.code]) {
        return PG_ERROR_MAP[err.code];
    }

    // Some Supabase errors have a message field that's already user-friendly
    if (err.message) {
        // Strip raw Postgres internals like "ERROR: 23505: ..."
        const cleaned = err.message.replace(/^ERROR:\s*\d+:\s*/i, '').trim();
        if (cleaned.length > 0 && cleaned.length < 200) {
            return cleaned;
        }
    }

    return fallback;
};
