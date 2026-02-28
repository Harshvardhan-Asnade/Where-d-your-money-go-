import { describe, it, expect } from 'vitest';
import { toAppError, getErrorMessage } from '@/lib/errors';

describe('toAppError', () => {
    it('handles Error instances', () => {
        const err = new Error('network failed');
        const result = toAppError(err, 'fallback');
        expect(result.name).toBe('Error');
        expect(result.message).toBe('network failed');
    });

    it('uses fallback when error message is empty', () => {
        const err = new Error('');
        const result = toAppError(err, 'fallback message');
        expect(result.message).toBe('fallback message');
    });

    it('handles plain string errors', () => {
        const result = toAppError('some error string', 'fallback');
        expect(result.message).toBe('some error string');
    });

    it('handles plain object errors (Supabase-style)', () => {
        const err = { message: 'Row not found', code: 'PGRST116' };
        const result = toAppError(err, 'fallback');
        // Should produce a friendly message via mapSupabaseError
        expect(result.message).toBeTruthy();
        expect(typeof result.message).toBe('string');
    });

    it('uses friendly Supabase error message for known codes', () => {
        const err = { message: 'dup key', code: '23505' };
        const result = toAppError(err, 'fallback');
        expect(result.message).toBe('This record already exists (duplicate).');
    });

    it('falls back to fallback for null/undefined errors', () => {
        expect(toAppError(null, 'fallback').message).toBe('fallback');
        expect(toAppError(undefined, 'fallback').message).toBe('fallback');
    });

    it('exposes status from error objects', () => {
        const err = { message: 'Unauthorized', code: '42501', status: 403 };
        const result = toAppError(err, 'fallback');
        expect(result.status).toBe(403);
        expect(result.code).toBe('42501');
    });
});

describe('getErrorMessage', () => {
    it('returns the message string directly', () => {
        const message = getErrorMessage(new Error('something broke'), 'default');
        expect(message).toBe('something broke');
    });

    it('returns fallback for empty error', () => {
        const message = getErrorMessage(null, 'my fallback');
        expect(message).toBe('my fallback');
    });

    it('returns default fallback when none provided', () => {
        const message = getErrorMessage(null);
        expect(message).toBe('Something went wrong');
    });
});
