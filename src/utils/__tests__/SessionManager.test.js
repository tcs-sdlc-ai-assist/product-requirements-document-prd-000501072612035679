import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetItem = vi.fn();
const mockSetItem = vi.fn();
const mockRemoveItem = vi.fn();

vi.mock('../PersistenceUtil.js', () => ({
  getItem: (...args) => mockGetItem(...args),
  setItem: (...args) => mockSetItem(...args),
  removeItem: (...args) => mockRemoveItem(...args),
}));

import {
  getSession,
  setSession,
  clearSession,
  isAuthenticated,
  getCurrentUserId,
  getCurrentUserRole,
  getCurrentUsername,
} from '../SessionManager.js';

describe('SessionManager', () => {
  const mockSession = {
    userId: 'user-1',
    role: 'admin',
    username: 'testadmin',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getSession', () => {
    it('returns session when stored', () => {
      mockGetItem.mockReturnValue(mockSession);

      const result = getSession();

      expect(result).toEqual(mockSession);
      expect(mockGetItem).toHaveBeenCalledWith('ws_session');
    });

    it('returns null when no session stored', () => {
      mockGetItem.mockReturnValue(null);

      const result = getSession();

      expect(result).toBeNull();
    });
  });

  describe('setSession', () => {
    it('calls setItem with ws_session key', () => {
      mockSetItem.mockReturnValue(true);

      const result = setSession(mockSession);

      expect(result).toBe(true);
      expect(mockSetItem).toHaveBeenCalledWith('ws_session', mockSession);
    });
  });

  describe('clearSession', () => {
    it('calls removeItem with ws_session key', () => {
      mockRemoveItem.mockReturnValue(true);

      const result = clearSession();

      expect(result).toBe(true);
      expect(mockRemoveItem).toHaveBeenCalledWith('ws_session');
    });
  });

  describe('isAuthenticated', () => {
    it('returns true when session exists', () => {
      mockGetItem.mockReturnValue(mockSession);

      const result = isAuthenticated();

      expect(result).toBe(true);
    });

    it('returns false when session is null', () => {
      mockGetItem.mockReturnValue(null);

      const result = isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe('getCurrentUserId', () => {
    it('returns userId from session', () => {
      mockGetItem.mockReturnValue(mockSession);

      const result = getCurrentUserId();

      expect(result).toBe('user-1');
    });

    it('returns null when no session', () => {
      mockGetItem.mockReturnValue(null);

      const result = getCurrentUserId();

      expect(result).toBeNull();
    });
  });

  describe('getCurrentUserRole', () => {
    it('returns role from session', () => {
      mockGetItem.mockReturnValue(mockSession);

      const result = getCurrentUserRole();

      expect(result).toBe('admin');
    });

    it('returns null when no session', () => {
      mockGetItem.mockReturnValue(null);

      const result = getCurrentUserRole();

      expect(result).toBeNull();
    });
  });

  describe('getCurrentUsername', () => {
    it('returns username from session', () => {
      mockGetItem.mockReturnValue(mockSession);

      const result = getCurrentUsername();

      expect(result).toBe('testadmin');
    });

    it('returns null when no session', () => {
      mockGetItem.mockReturnValue(null);

      const result = getCurrentUsername();

      expect(result).toBeNull();
    });
  });
});
