const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(ApiError.unprocessable('Validation failed', formatted));
  }
  return next();
};

const validateObjectIdParam = (paramName = 'id') => (req, _res, next) => {
  const val = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(val)) {
    return next(ApiError.badRequest(`Invalid ${paramName} identifier format`));
  }
  return next();
};

module.exports = {
  validateRequest,
  validateObjectIdParam,
};
