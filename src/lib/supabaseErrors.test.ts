import { describe, it, expect } from 'vitest';
import { mapSupabaseError } from '@/lib/supabaseErrors';

describe('mapSupabaseError', () => {
    it('maps a known duplicate key code to a friendly message', () => {
        const result = mapSupabaseError({ code: '23505', message: 'duplicate key value' }, 'fallback');
        expect(result).toBe('This record already exists (duplicate).');
    });

    it('maps a known RLS violation code', () => {
        const result = mapSupabaseError({ code: '42501', message: 'permission denied' }, 'fallback');
        expect(result).toBe('You do not have permission to perform this action.');
    });

    it('maps a JWT expiry code', () => {
        const result = mapSupabaseError({ code: 'PGRST301', message: 'JWT expired' }, 'fallback');
        expect(result).toBe('JWT expired — please sign in again.');
    });

    it('returns a cleaned message for unknown codes', () => {
        const result = mapSupabaseError(
            { code: 'UNKNOWN_CODE', message: 'Something specific happened' },
            'fallback'
        );
        expect(result).toBe('Something specific happened');
    });

    it('strips Postgres ERROR prefix from messages', () => {
        const result = mapSupabaseError(
            { code: 'UNKNOWN', message: 'ERROR: 23505: duplicate key value violates unique constraint' },
            'fallback'
        );
        // Cleaned result removes "ERROR: 23505: " prefix
        expect(result).not.toContain('ERROR:');
    });

    it('returns fallback when error is null', () => {
        const result = mapSupabaseError(null, 'fallback message');
        expect(result).toBe('fallback message');
    });

    it('returns fallback when error is an empty object', () => {
        const result = mapSupabaseError({}, 'fallback message');
        expect(result).toBe('fallback message');
    });

    it('returns the string value directly when a string is passed', () => {
        const result = mapSupabaseError('auth/invalid-email', 'fallback');
        expect(result).toBe('auth/invalid-email');
    });
});
