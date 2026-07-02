/**
 * Standardized error handling and response formatting utilities.
 *
 * @module ErrorHandler
 */

/**
 * Frozen map of application error codes to human-readable messages.
 *
 * @constant {Readonly<Record<string, string>>}
 */
export const ErrorCodes = Object.freeze({
  INVALID_CREDENTIALS: 'Invalid credentials',
  USERNAME_TAKEN: 'Username taken',
  UNAUTHORIZED: 'Unauthorized',
  NOT_FOUND: 'Not found',
  STORAGE_FAILURE: 'Storage failure',
  VALIDATION_ERROR: 'Validation error',
  CANNOT_DELETE_ADMIN: 'Cannot delete default admin',
  CANNOT_DELETE_SELF: 'Cannot delete yourself',
  NOT_AUTHENTICATED: 'Not authenticated',
});

/**
 * Create a standardized error response object.
 *
 * @param {string} error - The error message (use an {@link ErrorCodes} value).
 * @returns {{ success: false, error: string }}
 */
export function createErrorResponse(error) {
  return { success: false, error };
}

/**
 * Create a standardized success response object.
 *
 * @param {object} [data={}] - The payload to include alongside success.
 * @returns {{ success: true } & object}
 */
export function createSuccessResponse(data = {}) {
  return { success: true, ...data };
}
