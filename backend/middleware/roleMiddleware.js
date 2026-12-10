const ApiError = require('../utils/ApiError');

/**
 * Restricts route access to specified application roles (ADMIN or CUSTOMER).
 * Always runs after `protect`.
 */
const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden(`Access denied. Required role: ${allowedRoles.join(' or ')}`)
    );
  }

  return next();
};

module.exports = { authorize };
