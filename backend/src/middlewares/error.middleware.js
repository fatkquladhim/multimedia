const response = require('../utils/response');

/**
 * Global error handling middleware
 */
const errorMiddleware = (err, req, res, next) => {
  console.error('Error:', err);

  // Prisma errors
  if (err.code === 'P2002') {
    return response.error(res, 'Duplicate entry. This record already exists.', 409);
  }

  if (err.code === 'P2025') {
    return response.error(res, 'Record not found.', 404);
  }

  if (err.code === 'P2003') {
    return response.error(res, 'Foreign key constraint failed. Related record does not exist.', 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return response.error(res, 'Invalid token.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return response.error(res, 'Token expired.', 401);
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    return response.error(res, err.message, 400);
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return response.error(res, message, statusCode);
};

module.exports = errorMiddleware;
