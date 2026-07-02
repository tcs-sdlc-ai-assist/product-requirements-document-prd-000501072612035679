import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetItem = vi.fn();
const mockSetItem = vi.fn();

vi.mock('../PersistenceUtil.js', () => ({
  getItem: (...args) => mockGetItem(...args),
  setItem: (...args) => mockSetItem(...args),
}));

const mockIsAuthenticated = vi.fn();
const mockGetCurrentUserId = vi.fn();
const mockGetCurrentUserRole = vi.fn();

vi.mock('../SessionManager.js', () => ({
  isAuthenticated: (...args) => mockIsAuthenticated(...args),
  getCurrentUserId: (...args) => mockGetCurrentUserId(...args),
  getCurrentUserRole: (...args) => mockGetCurrentUserRole(...args),
}));

import { getBlogs, getBlogById, createBlog, editBlog, deleteBlog } from '../BlogManager.js';

const makeBlog = (overrides = {}) => ({
  id: 'b-1',
  title: 'Test Blog',
  body: 'This is the body.',
  authorId: 'author-1',
  createdAt: '2024-06-01T00:00:00.000Z',
  ...overrides,
});

describe('BlogManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSetItem.mockReturnValue(true);
  });

  describe('getBlogs', () => {
    it('returns array sorted desc by createdAt', () => {
      const older = makeBlog({ id: 'b-old', createdAt: '2024-01-01T00:00:00.000Z' });
      const newer = makeBlog({ id: 'b-new', createdAt: '2024-12-01T00:00:00.000Z' });
      mockGetItem.mockReturnValue([older, newer]);

      const result = getBlogs();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('b-new');
      expect(result[1].id).toBe('b-old');
    });

    it('returns empty array when storage returns null', () => {
      mockGetItem.mockReturnValue(null);

      const result = getBlogs();

      expect(result).toEqual([]);
    });

    it('returns empty array when storage returns empty array', () => {
      mockGetItem.mockReturnValue([]);

      const result = getBlogs();

      expect(result).toEqual([]);
    });
  });

  describe('getBlogById', () => {
    it('finds blog by id', () => {
      const blog = makeBlog();
      mockGetItem.mockReturnValue([blog]);

      const result = getBlogById('b-1');

      expect(result).toEqual(blog);
    });

    it('returns null for missing id', () => {
      mockGetItem.mockReturnValue([makeBlog()]);

      const result = getBlogById('nonexistent');

      expect(result).toBeNull();
    });

    it('returns null when storage is empty', () => {
      mockGetItem.mockReturnValue(null);

      const result = getBlogById('b-1');

      expect(result).toBeNull();
    });
  });

  describe('createBlog', () => {
    it('creates blog successfully', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('author-1');
      mockGetItem.mockReturnValue([]);

      const result = await createBlog('New Blog', 'Some content here');

      expect(result.success).toBe(true);
      expect(result.blog).toMatchObject({
        title: 'New Blog',
        body: 'Some content here',
        authorId: 'author-1',
      });
      expect(result.blog.id).toBeDefined();
      expect(result.blog.createdAt).toBeDefined();
      expect(mockSetItem).toHaveBeenCalled();
    });

    it('fails when not authenticated', async () => {
      mockIsAuthenticated.mockReturnValue(false);

      const result = await createBlog('Title', 'Body');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not authenticated');
    });

    it('fails on empty title', async () => {
      mockIsAuthenticated.mockReturnValue(true);

      const result = await createBlog('', 'Body');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('fails on title exceeding 100 chars', async () => {
      mockIsAuthenticated.mockReturnValue(true);

      const result = await createBlog('a'.repeat(101), 'Body');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('fails on empty body', async () => {
      mockIsAuthenticated.mockReturnValue(true);

      const result = await createBlog('Title', '');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('fails on body exceeding 5000 chars', async () => {
      mockIsAuthenticated.mockReturnValue(true);

      const result = await createBlog('Title', 'a'.repeat(5001));

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });
  });

  describe('editBlog', () => {
    const existingBlog = makeBlog({ id: 'b-1', authorId: 'author-1' });

    it('succeeds as author', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('author-1');
      mockGetCurrentUserRole.mockReturnValue('user');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await editBlog('b-1', 'Updated Title', 'Updated body');

      expect(result.success).toBe(true);
      expect(result.blog.title).toBe('Updated Title');
      expect(result.blog.body).toBe('Updated body');
    });

    it('succeeds as admin (not author)', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('admin-id');
      mockGetCurrentUserRole.mockReturnValue('admin');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await editBlog('b-1', 'Admin Edit', 'Admin body');

      expect(result.success).toBe(true);
      expect(result.blog.title).toBe('Admin Edit');
    });

    it('fails for non-author non-admin', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('other-user');
      mockGetCurrentUserRole.mockReturnValue('user');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await editBlog('b-1', 'Hijack', 'Evil');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unauthorized');
    });

    it('fails when not authenticated', async () => {
      mockIsAuthenticated.mockReturnValue(false);

      const result = await editBlog('b-1', 'Title', 'Body');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not authenticated');
    });

    it('fails for nonexistent blog', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetItem.mockReturnValue([]);

      const result = await editBlog('nonexistent', 'Title', 'Body');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not found');
    });
  });

  describe('deleteBlog', () => {
    const existingBlog = makeBlog({ id: 'b-1', authorId: 'author-1' });

    it('succeeds as author', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('author-1');
      mockGetCurrentUserRole.mockReturnValue('user');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await deleteBlog('b-1');

      expect(result.success).toBe(true);
      expect(mockSetItem).toHaveBeenCalled();
      const persisted = mockSetItem.mock.calls[0][1];
      expect(persisted).toHaveLength(0);
    });

    it('succeeds as admin (not author)', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('admin-id');
      mockGetCurrentUserRole.mockReturnValue('admin');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await deleteBlog('b-1');

      expect(result.success).toBe(true);
    });

    it('fails for non-author non-admin', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetCurrentUserId.mockReturnValue('other-user');
      mockGetCurrentUserRole.mockReturnValue('user');
      mockGetItem.mockReturnValue([existingBlog]);

      const result = await deleteBlog('b-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unauthorized');
    });

    it('fails when not authenticated', async () => {
      mockIsAuthenticated.mockReturnValue(false);

      const result = await deleteBlog('b-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not authenticated');
    });

    it('fails for nonexistent blog', async () => {
      mockIsAuthenticated.mockReturnValue(true);
      mockGetItem.mockReturnValue([]);

      const result = await deleteBlog('nonexistent');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not found');
    });
  });
});
