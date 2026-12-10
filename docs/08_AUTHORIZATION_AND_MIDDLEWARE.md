# 08 – Authorization and Middleware

## 1. Purpose
Explains Express middleware chaining, `next()`, authentication verification (`protect`), role-based access control (`authorize`), and validation middleware.

## 2. Middleware Execution Order
1. **Global Security (`backend/app.js`):** `helmet()` -> `cors()` -> `morgan()` -> `express.json()` -> `cookieParser()` -> `mongoSanitizeMiddleware` -> `apiRateLimiter`.
2. **Route Protection:**
   - `protect` (`backend/middleware/authMiddleware.js`) — Extracts and verifies JWT, loads `User`, verifies `isActive`, attaches `req.user`, or throws `401`.
   - `authorize('ADMIN')` (`backend/middleware/roleMiddleware.js`) — Checks `req.user.role`; throws `403 Forbidden` if unauthorized.
3. **Validation:**
   - `validateObjectIdParam('id')` — Rejects malformed MongoDB IDs with `400` before querying Mongoose.
   - `express-validator` rules + `validateRequest` — Returns `422` with structured field errors.
4. **Controller & Error Handler:**
   - Wrapped in `asyncHandler` so async rejections automatically pass to `next(err)` -> `errorHandler` (`backend/middleware/errorMiddleware.js`).

## 3. Example Protected Route
```javascript
router.patch(
  '/:id/approve',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  approveBookingValidator,
  validateRequest,
  bookingController.approveBooking
);
```

## 4. Common Errors
- **401 Unauthorized:** Cookie/Bearer token missing, expired, or account deactivated.
- **403 Forbidden:** Customer attempting an Admin-only endpoint or accessing another customer's booking/rent record.
