/**
 * Validation utility functions
 */

/**
 * Parse and validate ID parameter
 * Ensures ID is a valid positive integer
 * 
 * @param {string|number} id - ID to validate
 * @returns {number} - Parsed integer ID
 * @throws {Error} - If ID is invalid
 */
const parseId = (id) => {
  const parsed = parseInt(id, 10);
  
  if (isNaN(parsed) || parsed <= 0) {
    const error = new Error('Invalid ID. ID must be a positive integer.');
    error.statusCode = 400;
    throw error;
  }
  
  return parsed;
};

/**
 * Parse multiple IDs from an object
 * 
 * @param {Object} obj - Object containing ID fields
 * @param {string[]} idFields - Array of field names to parse
 * @returns {Object} - Object with parsed IDs
 */
const parseIds = (obj, idFields) => {
  const result = { ...obj };
  
  for (const field of idFields) {
    if (result[field] !== undefined && result[field] !== null) {
      result[field] = parseId(result[field]);
    }
  }
  
  return result;
};

/**
 * Validate pagination parameters
 * 
 * @param {string|number} page - Page number
 * @param {string|number} limit - Items per page
 * @returns {{ page: number, limit: number }} - Validated pagination params
 */
const parsePagination = (page, limit) => {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  
  return { page: parsedPage, limit: parsedLimit };
};

/**
 * Validate email format
 * 
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * 
 * @param {string} password - Password to validate
 * @returns {{ valid: boolean, message: string }} - Validation result
 */
const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long.' };
  }
  
  if (password.length > 100) {
    return { valid: false, message: 'Password must be less than 100 characters.' };
  }
  
  return { valid: true, message: '' };
};

module.exports = {
  parseId,
  parseIds,
  parsePagination,
  isValidEmail,
  validatePassword
};
