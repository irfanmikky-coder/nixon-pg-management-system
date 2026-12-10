const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/environment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const COOKIE_NAME = 'nixon_token';

/**
 * Extracts JWT from HttpOnly cookie (primary for browser sessions)
 * or Authorization: Bearer <token> header (for API clients / tests).
 */
const extractToken = (req) => {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw ApiError.unauthorized('Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Session expired. Please log in again.');
    }
    throw ApiError.unauthorized('Invalid authentication token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw ApiError.unauthorized('Account no longer exists.');
  }

  if (!user.isActive) {
    throw ApiError.unauthorized('Your account has been deactivated. Contact Nixon PG Admin.');
  }

  req.user = user;
  next();
});

module.exports = {
  COOKIE_NAME,
  extractToken,
  protect,
};
