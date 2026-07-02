import { describe, it, expect } from 'vitest';
import { createErrorResponse, createSuccessResponse, ErrorCodes } from '../ErrorHandler.js';

describe('ErrorHandler', () => {
  describe('createErrorResponse', () => {
    it('returns { success: false, error: msg }', () => {
      const result = createErrorResponse('Something went wrong');

      expect(result).toEqual({ success: false, error: 'Something went wrong' });
    });

    it('works with an ErrorCodes value', () => {
      const result = createErrorResponse(ErrorCodes.NOT_FOUND);

      expect(result).toEqual({ success: false, error: 'Not found' });
    });
  });

  describe('createSuccessResponse', () => {
    it('returns { success: true } with no data', () => {
      const result = createSuccessResponse();

      expect(result).toEqual({ success: true });
    });

    it('spreads data into the response', () => {
      const result = createSuccessResponse({ user: { id: '1' }, token: 'abc' });

      expect(result).toEqual({ success: true, user: { id: '1' }, token: 'abc' });
    });

    it('handles empty object data', () => {
      const result = createSuccessResponse({});

      expect(result).toEqual({ success: true });
    });
  });

  describe('ErrorCodes', () => {
    it('has all 9 codes defined', () => {
      const keys = Object.keys(ErrorCodes);

      expect(keys).toHaveLength(9);
      expect(keys).toContain('INVALID_CREDENTIALS');
      expect(keys).toContain('USERNAME_TAKEN');
      expect(keys).toContain('UNAUTHORIZED');
      expect(keys).toContain('NOT_FOUND');
      expect(keys).toContain('STORAGE_FAILURE');
      expect(keys).toContain('VALIDATION_ERROR');
      expect(keys).toContain('CANNOT_DELETE_ADMIN');
      expect(keys).toContain('CANNOT_DELETE_SELF');
      expect(keys).toContain('NOT_AUTHENTICATED');
    });

    it('is frozen (immutable)', () => {
      expect(Object.isFrozen(ErrorCodes)).toBe(true);
    });

    it('each code maps to a non-empty string', () => {
      Object.values(ErrorCodes).forEach((message) => {
        expect(typeof message).toBe('string');
        expect(message.length).toBeGreaterThan(0);
      });
    });
  });
});
