# 20 – Security Guidelines

## 1. Purpose
Summarizes the defense-in-depth security measures protecting Nixon PG accounts, APIs, and resident data.

## 2. Implemented Security Controls
- **Password Security:** Hashed with `bcryptjs` (12 salt rounds for registration/admin); `passwordHash` has `select: false` and is stripped in all serializers.
- **JWT & Cookie Security:** Signed with `JWT_SECRET`, stored in `HttpOnly`, `SameSite=lax` cookies (`nixon_token`) to prevent XSS token theft.
- **RBAC & Ownership Checks:** Every Admin endpoint enforces `protect` + `authorize('ADMIN')`; customer endpoints check `customerId === req.user._id` or `student.userId === req.user._id`.
- **No Public Admin Registration:** `POST /api/auth/register` hardcodes `role: 'CUSTOMER'`.
- **NoSQL Injection Prevention:** `mongoSanitizeMiddleware` recursively strips keys starting with `$` or containing `.` from `req.body`, `req.query`, and `req.params`.
- **Headers, CORS & Rate Limiting:** `helmet`, strict `CORS` (`CLIENT_URL` with `credentials: true`), `authRateLimiter`, and `apiRateLimiter`.
- **Log Redaction:** `backend/utils/logger.js` automatically redacts password, token, secret, and URI fields.
- **Privacy:** Public room endpoints return only room/bed inventory—never resident names, phone numbers, payments, or identity documents.
