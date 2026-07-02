import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetItem = vi.fn();
const mockSetItem = vi.fn();

vi.mock('../PersistenceUtil.js', () => ({
  getItem: (...args) => mockGetItem(...args),
  setItem: (...args) => mockSetItem(...args),
}));

const mockGetSession = vi.fn();
const mockGetCurrentUserId = vi.fn();

vi.mock('../SessionManager.js', () => ({
  getSession: (...args) => mockGetSession(...args),
  getCurrentUserId: (...args) => mockGetCurrentUserId(...args),
}));

import { getUsers, getUserById, createUser, deleteUser } from '../UserManager.js';

const makeUser = (overrides = {}) => ({
  id: 'u-1',
  username: 'testuser',
  password: 'password123',
  role: 'user',
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('UserManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSetItem.mockReturnValue(true);
  });

  describe('getUsers', () => {
    it('returns array of users', () => {
      const users = [makeUser(), makeUser({ id: 'u-2', username: 'other' })];
      mockGetItem.mockReturnValue(users);

      const result = getUsers();

      expect(result).toEqual(users);
      expect(mockGetItem).toHaveBeenCalledWith('ws_users');
    });

    it('returns empty array when storage returns null', () => {
      mockGetItem.mockReturnValue(null);

      const result = getUsers();

      expect(result).toEqual([]);
    });

    it('returns empty array when storage returns non-array', () => {
      mockGetItem.mockReturnValue('garbage');

      const result = getUsers();

      expect(result).toEqual([]);
    });
  });

  describe('getUserById', () => {
    it('finds user by id', () => {
      const users = [makeUser(), makeUser({ id: 'u-2', username: 'target' })];
      mockGetItem.mockReturnValue(users);

      const result = getUserById('u-2');

      expect(result).toEqual(users[1]);
    });

    it('returns null for missing id', () => {
      mockGetItem.mockReturnValue([makeUser()]);

      const result = getUserById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createUser', () => {
    it('creates user successfully', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await createUser('newuser', 'password123', 'user');

      expect(result.success).toBe(true);
      expect(result.user).toMatchObject({
        username: 'newuser',
        password: 'password123',
        role: 'user',
      });
      expect(result.user.id).toBeDefined();
      expect(result.user.createdAt).toBeDefined();
      expect(mockSetItem).toHaveBeenCalled();
    });

    it('fails on duplicate username (case-insensitive)', async () => {
      mockGetItem.mockReturnValue([makeUser({ username: 'NewUser' })]);

      const result = await createUser('newuser', 'password123', 'user');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Username taken');
    });

    it('fails on short username (less than 3 chars)', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await createUser('ab', 'password123', 'user');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Validation error');
    });

    it('fails on short password (less than 6 chars)', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await createUser('validuser', '12345', 'user');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Validation error');
    });

    it('fails on empty username', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await createUser('', 'password123', 'user');

      expect(result.success).toBe(false);
    });

    it('fails on empty password', async () => {
      mockGetItem.mockReturnValue([]);

      const result = await createUser('validuser', '', 'user');

      expect(result.success).toBe(false);
    });
  });

  describe('deleteUser', () => {
    it('deletes user successfully', async () => {
      const users = [makeUser({ username: 'admin' }), makeUser({ id: 'u-2', username: 'regular' })];
      mockGetItem.mockReturnValue(users);
      mockGetCurrentUserId.mockReturnValue('u-1');

      const result = await deleteUser('u-2');

      expect(result.success).toBe(true);
      expect(mockSetItem).toHaveBeenCalled();
      const persisted = mockSetItem.mock.calls[0][1];
      expect(persisted).toHaveLength(1);
      expect(persisted[0].username).toBe('admin');
    });

    it('fails to delete default admin (username === "admin")', async () => {
      const users = [makeUser({ username: 'admin' })];
      mockGetItem.mockReturnValue(users);

      const result = await deleteUser('u-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Cannot delete default admin');
    });

    it('fails self-delete', async () => {
      const users = [makeUser({ id: 'u-1', username: 'regular' })];
      mockGetItem.mockReturnValue(users);
      mockGetCurrentUserId.mockReturnValue('u-1');

      const result = await deleteUser('u-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Cannot delete yourself');
    });

    it('fails for nonexistent user', async () => {
      mockGetItem.mockReturnValue([makeUser()]);

      const result = await deleteUser('nonexistent');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not found');
    });
  });
});
