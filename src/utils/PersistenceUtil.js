/**
 * Safe localStorage access wrapper with error handling.
 * All operations are wrapped in try/catch to handle quota exceeded,
 * private browsing restrictions, and corrupt data gracefully.
 *
 * @module PersistenceUtil
 */

/**
 * Retrieve and parse a value from localStorage.
 *
 * @param {string} key - The localStorage key to read.
 * @returns {*} The parsed value, or null if the key does not exist or an error occurs.
 */
export function getItem(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error(`PersistenceUtil.getItem('${key}'):`, error);
    return null;
  }
}

/**
 * Serialize and store a value in localStorage.
 *
 * @param {string} key - The localStorage key to write.
 * @param {*} value - The value to serialize and store.
 * @returns {boolean} True on success, false on failure.
 */
export function setItem(key, value) {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`PersistenceUtil.setItem('${key}'):`, error);
    return false;
  }
}

/**
 * Remove a key from localStorage.
 *
 * @param {string} key - The localStorage key to remove.
 * @returns {boolean} True on success, false on failure.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`PersistenceUtil.removeItem('${key}'):`, error);
    return false;
  }
}

/**
 * Seed default data on first load.
 *
 * If ws_users is empty or missing, creates the default admin user.
 * If ws_blogs is missing, initializes it as an empty array.
 * Safe to call on every app start — only writes when data is absent.
 */
export function initDefaultData() {
  const users = getItem('ws_users');

  if (!users || users.length === 0) {
    const defaultAdmin = {
      id: crypto.randomUUID(),
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    setItem('ws_users', [defaultAdmin]);
  }

  const blogs = getItem('ws_blogs');
  if (blogs === null) {
    setItem('ws_blogs', []);
  }
}
