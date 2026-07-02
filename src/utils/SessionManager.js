/**
 * Session management wrapping the ws_session localStorage key.
 *
 * Provides read/write/clear access to the current user session,
 * plus convenience accessors for the session's userId, role, and username.
 *
 * @module SessionManager
 */

import { getItem, setItem, removeItem } from './PersistenceUtil.js';

/** @constant {string} */
const SESSION_KEY = 'ws_session';

/**
 * Read the current session from localStorage.
 *
 * @returns {object|null} The parsed session object, or null if no session exists.
 */
export function getSession() {
  return getItem(SESSION_KEY);
}

/**
 * Persist a session object to localStorage.
 *
 * @param {object} session - The session object to store.
 * @returns {boolean} True on success, false on failure.
 */
export function setSession(session) {
  return setItem(SESSION_KEY, session);
}

/**
 * Remove the current session from localStorage.
 *
 * @returns {boolean} True on success, false on failure.
 */
export function clearSession() {
  return removeItem(SESSION_KEY);
}

/**
 * Check whether a user is currently authenticated.
 *
 * @returns {boolean} True if a session exists, false otherwise.
 */
export function isAuthenticated() {
  return getSession() !== null;
}

/**
 * Get the current user's id from the session.
 *
 * @returns {string|null} The userId, or null if no session exists.
 */
export function getCurrentUserId() {
  const session = getSession();
  return session ? session.userId : null;
}

/**
 * Get the current user's role from the session.
 *
 * @returns {'admin'|'user'|null} The role, or null if no session exists.
 */
export function getCurrentUserRole() {
  const session = getSession();
  return session ? session.role : null;
}

/**
 * Get the current user's username from the session.
 *
 * @returns {string|null} The username, or null if no session exists.
 */
export function getCurrentUsername() {
  const session = getSession();
  return session ? session.username : null;
}
