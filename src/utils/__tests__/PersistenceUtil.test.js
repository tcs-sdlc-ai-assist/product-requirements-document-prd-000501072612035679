import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getItem, setItem, removeItem, initDefaultData } from '../PersistenceUtil.js';

// Mock global localStorage
const localStorageMock = {
  store: {},
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};

vi.stubGlobal('localStorage', localStorageMock);

// Mock crypto.randomUUID for initDefaultData
const mockUUID = '00000000-0000-0000-0000-000000000001';
vi.stubGlobal('crypto', {
  randomUUID: vi.fn(() => mockUUID),
});

describe('PersistenceUtil', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.store = {};

    // Default implementations
    localStorageMock.getItem.mockImplementation((key) => {
      if (key in localStorageMock.store) {
        return localStorageMock.store[key];
      }
      return null;
    });

    localStorageMock.setItem.mockImplementation((key, value) => {
      localStorageMock.store[key] = value;
    });

    localStorageMock.removeItem.mockImplementation((key) => {
      delete localStorageMock.store[key];
    });
  });

  describe('getItem', () => {
    it('returns parsed JSON for an existing key', () => {
      const data = { name: 'test', count: 42 };
      localStorageMock.store['testKey'] = JSON.stringify(data);

      const result = getItem('testKey');

      expect(result).toEqual(data);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('testKey');
    });

    it('returns null for a missing key', () => {
      const result = getItem('nonexistent');

      expect(result).toBeNull();
    });

    it('returns null on JSON parse error', () => {
      localStorageMock.store['badKey'] = 'not-valid-json{{{'
;

      const result = getItem('badKey');

      expect(result).toBeNull();
    });
  });

  describe('setItem', () => {
    it('returns true on success', () => {
      const result = setItem('testKey', { hello: 'world' });

      expect(result).toBe(true);
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'testKey',
        JSON.stringify({ hello: 'world' })
      );
    });

    it('returns false when storage throws', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('QuotaExceeded');
      });

      const result = setItem('testKey', 'value');

      expect(result).toBe(false);
    });
  });

  describe('removeItem', () => {
    it('returns true on success', () => {
      localStorageMock.store['testKey'] = 'somevalue';

      const result = removeItem('testKey');

      expect(result).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('testKey');
    });

    it('returns false on error', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Access denied');
      });

      const result = removeItem('testKey');

      expect(result).toBe(false);
    });
  });

  describe('initDefaultData', () => {
    it('seeds admin user and empty blogs when ws_users is empty', () => {
      localStorageMock.store['ws_users'] = JSON.stringify([]);

      initDefaultData();

      const storedUsers = JSON.parse(localStorageMock.store['ws_users']);
      expect(storedUsers).toHaveLength(1);
      expect(storedUsers[0]).toMatchObject({
        id: mockUUID,
        username: 'admin',
        password: 'admin123',
        role: 'admin',
      });
      expect(storedUsers[0].createdAt).toBeDefined();

      const storedBlogs = JSON.parse(localStorageMock.store['ws_blogs']);
      expect(storedBlogs).toEqual([]);
    });

    it('seeds admin user and empty blogs when ws_users is missing', () => {
      // ws_users not in store at all
      initDefaultData();

      const storedUsers = JSON.parse(localStorageMock.store['ws_users']);
      expect(storedUsers).toHaveLength(1);
      expect(storedUsers[0].username).toBe('admin');

      const storedBlogs = JSON.parse(localStorageMock.store['ws_blogs']);
      expect(storedBlogs).toEqual([]);
    });

    it('does not overwrite existing users', () => {
      const existingUsers = [{ id: 'abc', username: 'existing', password: 'pw', role: 'user', createdAt: '2024-01-01' }];
      localStorageMock.store['ws_users'] = JSON.stringify(existingUsers);

      initDefaultData();

      const storedUsers = JSON.parse(localStorageMock.store['ws_users']);
      expect(storedUsers).toEqual(existingUsers);
    });

    it('does not overwrite existing blogs', () => {
      const existingBlogs = [{ id: 'b1', title: 'Hello' }];
      localStorageMock.store['ws_users'] = JSON.stringify([{ id: 'u1', username: 'admin' }]);
      localStorageMock.store['ws_blogs'] = JSON.stringify(existingBlogs);

      initDefaultData();

      const storedBlogs = JSON.parse(localStorageMock.store['ws_blogs']);
      expect(storedBlogs).toEqual(existingBlogs);
    });
  });
});
