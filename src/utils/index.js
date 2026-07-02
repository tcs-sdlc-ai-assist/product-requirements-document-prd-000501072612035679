/**
 * Barrel export for all utility modules.
 *
 * Re-exports every public symbol from the utils/ directory so consumers
 * can import from a single entry point:
 *
 *   import { login, getBlogs, ErrorCodes } from '../utils/index.js';
 *
 * @module utils
 */

export { getItem, setItem, removeItem, initDefaultData } from './PersistenceUtil.js';
export { createErrorResponse, createSuccessResponse, ErrorCodes } from './ErrorHandler.js';
export {
  getSession,
  setSession,
  clearSession,
  isAuthenticated,
  getCurrentUserId,
  getCurrentUserRole,
  getCurrentUsername,
} from './SessionManager.js';
export { getUsers, getUserById, createUser, deleteUser } from './UserManager.js';
export { login, register, logout } from './AuthManager.js';
export { getBlogs, getBlogById, createBlog, editBlog, deleteBlog } from './BlogManager.js';
