/**
 * User CRUD operations wrapping the ws_users localStorage key.
 *
 * Provides read, create, and delete operations for user records.
 * All mutations are validated and persisted through PersistenceUtil.
 *
 * @module UserManager
 */

import { getItem, setItem } from './PersistenceUtil.js';
import { getSession, getCurrentUserId } from './SessionManager.js';
import { ErrorCodes } from './ErrorHandler.js';

/** @constant {string} */
const USERS_KEY = 'ws_users';

/**
 * Read all users from localStorage.
 *
 * @returns {object[]} The array of user objects, or an empty array if none exist.
 */
export function getUsers() {
  const users = getItem(USERS_KEY);
  return Array.isArray(users) ? users : [];
}

/**
 * Find a single user by id.
 *
 * @param {string} userId - The user id to look up.
 * @returns {object|null} The matching user object, or null if not found.
 */
export function getUserById(userId) {
  const users = getUsers();
  return users.find((user) => user.id === userId) || null;
}

/**
 * Create a new user and persist to localStorage.
 *
 * Validates:
 *  - username is required, at least 3 characters, and unique
 *  - password is required and at least 6 characters
 *  - role must be 'admin' or 'user'
 *
 * On success the user is assigned a crypto.randomUUID() id and an ISO 8601
 * createdAt timestamp, then appended to the users array and persisted.
 *
 * @param {string} username - The desired username.
 * @param {string} password - The desired password.
 * @param {'admin'|'user'} role - The user's role.
 * @returns {Promise<{success: boolean, user?: object, error?: string}>}
 */
export async function createUser(username, password, role) {
  try {
    // --- validation ---
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR + ': username must be at least 3 characters' };
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR + ': password must be at least 6 characters' };
    }

    if (role !== 'admin' && role !== 'user') {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR + ': role must be "admin" or "user"' };
    }

    const users = getUsers();

    // uniqueness check (case-insensitive)
    const trimmed = username.trim();
    const exists = users.some(
      (u) => u.username.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      return { success: false, error: ErrorCodes.USERNAME_TAKEN };
    }

    // --- create ---
    const newUser = {
      id: crypto.randomUUID(),
      username: trimmed,
      password,
      role,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    const persisted = setItem(USERS_KEY, users);
    if (!persisted) {
      return { success: false, error: ErrorCodes.STORAGE_FAILURE };
    }

    return { success: true, user: newUser };
  } catch (error) {
    console.error('UserManager.createUser:', error);
    return { success: false, error: ErrorCodes.STORAGE_FAILURE };
  }
}

/**
 * Delete a user by id.
 *
 * Guards:
 *  - User must exist.
 *  - Cannot delete the default admin (username === 'admin').
 *  - Cannot delete the currently authenticated user.
 *
 * @param {string} userId - The id of the user to delete.
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteUser(userId) {
  try {
    const users = getUsers();
    const target = users.find((u) => u.id === userId);

    if (!target) {
      return { success: false, error: ErrorCodes.NOT_FOUND };
    }

    // guard: cannot delete the default admin
    if (target.username === 'admin') {
      return { success: false, error: ErrorCodes.CANNOT_DELETE_ADMIN };
    }

    // guard: cannot delete yourself
    const currentUserId = getCurrentUserId();
    if (currentUserId && target.id === currentUserId) {
      return { success: false, error: ErrorCodes.CANNOT_DELETE_SELF };
    }

    const filtered = users.filter((u) => u.id !== userId);

    const persisted = setItem(USERS_KEY, filtered);
    if (!persisted) {
      return { success: false, error: ErrorCodes.STORAGE_FAILURE };
    }

    return { success: true };
  } catch (error) {
    console.error('UserManager.deleteUser:', error);
    return { success: false, error: ErrorCodes.STORAGE_FAILURE };
  }
}
