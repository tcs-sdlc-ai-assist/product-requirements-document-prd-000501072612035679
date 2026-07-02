import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetItem = vi.fn();
const mockSetItem = vi.fn();

vi.mock('../PersistenceUtil.js', () => ({
  getItem: (...args) => mockGetItem(...args),
  setItem: (...args) => mockSetItem(...args),
}));

const mockGetSession = vi.fn();
const mockSetSession = vi.fn();
const mockClearSession = vi.fn();

vi.mock('../SessionManager.js', () => ({
  getSession: (...args) => mockGetSession(...args),
  setSession: (...args) => mockSetSession(...args),
  clearSession: (...args) => mockClearSession(...args),
}));

import { login, register, logout, getCurrentSession } from '../AuthManager.js';

const makeUser = (overrides = {}) => ({
  id: 'u-1',
  username: 'testuser',
  password: 'correctpw',
  role: 'user',
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('AuthManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSetItem.mockReturnValue(true);
    mockSetSession.mockReturnValue(true);
  });

  describe('login', () => {
    it('succeeds with correct credentials', async () => {
      const user = makeUser();
      mockGetItem.mockReturnValue([user]);

      const result = await login('testuser', 'correctpw');

      expect(result.success).toBe(true);
      expect(result.session).toEqual({
        userId: 'u-1',
        role: 'user',
        username: 'testuser',
      });
      expect(mockSetSession).toHaveBeenCalledWith(result.session);
    });

    it('fails with wrong password', async () => {
      mockGetItem.mockReturnValue([makeUser()]);

      const result = await login('testuser', 'wrongpw');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });

    it('fails with nonexistent user', async () => {
      mockGetItem.mockReturnValue([makeUser()]);

      const result = await login('ghost', 'any');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });

    it('fails when users list is empty', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await login('testuser', 'correctpw');

      expect(result.success).toBe(false);
    });
  });

  describe('register', () => {
    it('registers successfully', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await register('newuser', 'password123');

      expect(result.success).toBe(true);
      expect(result.user).toMatchObject({
        username: 'newuser',
        role: 'user',
      });
      expect(result.user.id).toBeDefined();
      expect(result.session).toBeDefined();
      expect(mockSetItem).toHaveBeenCalled();
      expect(mockSetSession).toHaveBeenCalled();
    });

    it('fails on duplicate username (case-insensitive)', async () => {
      mockGetItem.mockReturnValue([makeUser({ username: 'NewUser' })]);

      const result = await register('newuser', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Username taken');
    });

    it('fails on short username (less than 3 chars)', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await register('ab', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('fails on short password (less than 6 chars)', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await register('validuser', '12345');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('fails on empty username', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await register('', 'password123');

      expect(result.success).toBe(false);
    });

    it('fails on empty password', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await register('validuser', '');

      expect(result.success).toBe(false);
    });
  });

  describe('logout', () => {
    it('calls clearSession', () => {
      logout();

      expect(mockClearSession).toHaveBeenCalled();
    });
  });

  describe('getCurrentSession', () => {
    it('delegates to SessionManager.getSession', () => {
      const session = { userId: 'u-1', role: 'user', username: 'test' };
      mockGetSession.mockReturnValue(session);

      const result = getCurrentSession();

      expect(result).toEqual(session);
      expect(mockGetSession).toHaveBeenCalled();
    });

    it('returns null when no session', () => {
      mockGetSession.mockReturnValue(null);

      const result = getCurrentSession();

      expect(result).toBeNull();
    });
  });
});
