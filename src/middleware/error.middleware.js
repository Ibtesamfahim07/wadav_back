// src/middleware/error.middleware.js
import { logger } from '../utils/logger.js';
import { error } from '../utils/response.js';

export const errorHandler = (err, req, res, next) => {
  logger.error(err.stack);
  error(res, 'Something went wrong!', 500);
};