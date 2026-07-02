/**
 * Authentication logic for WriteSpace.
 *
 * Handles login, registration, logout, and session retrieval
 * backed by localStorage via PersistenceUtil and SessionManager.
 *
 * @module AuthManager
 */

import { getItem, setItem } from './PersistenceUtil.js';
import { getSession, setSession, clearSession } from './SessionManager.js';
import { ErrorCodes } from './ErrorHandler.js';

/** @constant {string} */
const USERS_KEY = 'ws_users';

/**
 * Authenticate a user by username and password.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Promise<{ success: true, session: object } | { success: false, error: string }>}
 */
export async function login(username, password) {
  try {
    const users = getItem(USERS_KEY) || [];
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      return { success: false, error: ErrorCodes.INVALID_CREDENTIALS };
    }

    const session = {
      userId: user.id,
      role: user.role,
      username: user.username,
    };

    setSession(session);

    return { success: true, session };
  } catch (error) {
    console.error('AuthManager.login:', error);
    return { success: false, error: ErrorCodes.INVALID_CREDENTIALS };
  }
}

/**
 * Register a new user account.
 *
 * Validates username (required, min 3 chars) and password (required, min 6 chars),
 * checks uniqueness, persists the new user, and auto-creates a session.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Promise<{ success: true, user: object, session: object } | { success: false, error: string }>}
 */
export async function register(username, password) {
  try {
    // --- validation ---
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return { success: false, error: ErrorCodes.VALIDATION_ERROR };
    }

    const trimmedUsername = username.trim();

    // --- uniqueness check ---
    const users = getItem(USERS_KEY) || [];
    const exists = users.some(
      (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (exists) {
      return { success: false, error: ErrorCodes.USERNAME_TAKEN };
    }

    // --- create user ---
    const user = {
      id: crypto.randomUUID(),
      username: trimmedUsername,
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    setItem(USERS_KEY, users);

    // --- auto-create session ---
    const session = {
      userId: user.id,
      role: user.role,
      username: user.username,
    };
    setSession(session);

    return { success: true, user, session };
  } catch (error) {
    console.error('AuthManager.register:', error);
    return { success: false, error: ErrorCodes.VALIDATION_ERROR };
  }
}

/**
 * Log out the current user by clearing the session.
 */
export function logout() {
  clearSession();
}

/**
 * Retrieve the current session, if any.
 *
 * @returns {object|null} The session object, or null.
 */
export function getCurrentSession() {
  return getSession();
}
