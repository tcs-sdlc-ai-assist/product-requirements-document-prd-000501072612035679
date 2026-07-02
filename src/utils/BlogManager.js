/**
 * Blog CRUD operations with ownership enforcement.
 *
 * All mutating operations require authentication and enforce
 * that only the author (or an admin) may edit or delete a blog.
 *
 * @module BlogManager
 */

import { getItem, setItem } from './PersistenceUtil.js';
import {
  isAuthenticated,
  getCurrentUserId,
  getCurrentUserRole,
} from './SessionManager.js';
import { ErrorCodes } from './ErrorHandler.js';

/** @constant {string} */
const BLOGS_KEY = 'ws_blogs';

/**
 * Retrieve all blogs, sorted newest-first.
 *
 * @returns {object[]} Array of blog objects (empty array fallback).
 */
export function getBlogs() {
  try {
    const blogs = getItem(BLOGS_KEY) || [];
    return blogs.slice().sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  } catch (error) {
    console.error('BlogManager.getBlogs:', error);
    return [];
  }
}

/**
 * Find a single blog by its id.
 *
 * @param {string} blogId
 * @returns {object|null} The blog object, or null if not found.
 */
export function getBlogById(blogId) {
  try {
    const blogs = getItem(BLOGS_KEY) || [];
    return blogs.find((b) => b.id === blogId) || null;
  } catch (error) {
    console.error('BlogManager.getBlogById:', error);
    return null;
  }
}

/**
 * Create a new blog post.
 *
 * Requires authentication.  Validates title (required, max 100 chars)
 * and body (required, max 5000 chars).
 *
 * @param {string} title
 * @param {string} body
 * @returns {Promise<{ success: true, blog: object } | { success: false, error: string }>}
 */
export async function createBlog(title, body) {
  try {
    // --- auth check ---
    if (!isAuthenticated()) {
      return { success: false, error: ErrorCodes.NOT_AUTHENTICATED };
    }

    // --- validation ---
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }
    if (title.trim().length > 100) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    if (!body || typeof body !== 'string' || body.trim().length === 0) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }
    if (body.length > 5000) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    const userId = getCurrentUserId();

    const blog = {
      id: crypto.randomUUID(),
      title: title.trim(),
      body: body.trim(),
      authorId: userId,
      createdAt: new Date().toISOString(),
    };

    const blogs = getItem(BLOGS_KEY) || [];
    blogs.push(blog);
    setItem(BLOGS_KEY, blogs);

    return { success: true, blog };
  } catch (error) {
    console.error('BlogManager.createBlog:', error);
    return { success: false, error: ErrorCodes.VALIDATION_ERROR };
  }
}

/**
 * Edit an existing blog post.
 *
 * Requires authentication.  Only the author or an admin may edit.
 *
 * @param {string} blogId
 * @param {string} title
 * @param {string} body
 * @returns {Promise<{ success: true, blog: object } | { success: false, error: string }>}
 */
export async function editBlog(blogId, title, body) {
  try {
    // --- auth check ---
    if (!isAuthenticated()) {
      return { success: false, error: ErrorCodes.NOT_AUTHENTICATED };
    }

    // --- validation ---
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }
    if (title.trim().length > 100) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    if (!body || typeof body !== 'string' || body.trim().length === 0) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }
    if (body.length > 5000) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    const blogs = getItem(BLOGS_KEY) || [];
    const blog = blogs.find((b) => b.id === blogId);

    if (!blog) {
      return { success: false, error: ErrorCodes.NOT_FOUND };
    }

    // --- ownership check ---
    const role = getCurrentUserRole();
    const userId = getCurrentUserId();

    if (role !== 'admin' && blog.authorId !== userId) {
      return { success: false, error: ErrorCodes.UNAUTHORIZED };
    }

    blog.title = title.trim();
    blog.body = body.trim();

    setItem(BLOGS_KEY, blogs);

    return { success: true, blog };
  } catch (error) {
    console.error('BlogManager.editBlog:', error);
    return { success: false, error: ErrorCodes.VALIDATION_ERROR };
  }
}

/**
 * Delete a blog post.
 *
 * Requires authentication.  Only the author or an admin may delete.
 *
 * @param {string} blogId
 * @returns {Promise<{ success: true } | { success: false, error: string }>}
 */
export async function deleteBlog(blogId) {
  try {
    // --- auth check ---
    if (!isAuthenticated()) {
      return { success: false, error: ErrorCodes.NOT_AUTHENTICATED };
    }

    const blogs = getItem(BLOGS_KEY) || [];
    const blog = blogs.find((b) => b.id === blogId);

    if (!blog) {
      return { success: false, error: ErrorCodes.NOT_FOUND };
    }

    // --- ownership check ---
    const role = getCurrentUserRole();
    const userId = getCurrentUserId();

    if (role !== 'admin' && blog.authorId !== userId) {
      return { success: false, error: ErrorCodes.UNAUTHORIZED };
    }

    const filtered = blogs.filter((b) => b.id !== blogId);
    setItem(BLOGS_KEY, filtered);

    return { success: true };
  } catch (error) {
    console.error('BlogManager.deleteBlog:', error);
    return { success: false, error: ErrorCodes.VALIDATION_ERROR };
  }
}
