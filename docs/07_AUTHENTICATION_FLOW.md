# 07 – Authentication Flow

## 1. Purpose
Explains registration, shared login, password hashing with `bcryptjs`, JWT claims, `HttpOnly` cookie storage, logout, and protected routes.

## 2. Authentication Sequence Diagram
```mermaid
sequenceDiagram
    actor User
    participant React as Frontend (AuthContext)
    participant API as Express (/api/auth)
    participant DB as MongoDB (User)

    User->>React: Submit Login (email, password)
    React->>API: POST /api/auth/login (withCredentials: true)
    API->>DB: User.findOne({ email }).select('+passwordHash')
    API->>API: Check user.isActive & bcrypt.compare(password, passwordHash)
    API->>API: Sign JWT { sub: user._id, role: user.role }
    API-->>React: Set-Cookie: nixon_token (HttpOnly, SameSite) + safe user JSON
    React->>React: Redirect ADMIN -> /admin/dashboard | CUSTOMER -> /customer/dashboard
```

## 3. Registration & Role Protection
- Endpoint: `POST /api/auth/register` (`backend/controllers/authController.js`).
- Public registration **always** sets `role: 'CUSTOMER'`. Even if a client sends `"role": "ADMIN"` in the JSON body, it is ignored.
- Password is hashed with `bcryptjs` (`saltRounds = 12`). `passwordHash` has `select: false` in `User.js` and is stripped in `toJSON` / `sanitizeUser`.

## 4. JWT & Storage Strategy
- Payload claims: `sub` (user ID), `role` (`ADMIN` or `CUSTOMER`), `iat`, `exp`.
- Primary browser storage: **`HttpOnly` cookie (`nixon_token`)** with `SameSite=lax` (or configured `COOKIE_SAME_SITE`) and `Secure` in production. This prevents XSS scripts from reading the token via `document.cookie` or `localStorage`.
- API / Postman compatibility: `extractToken` in `backend/middleware/authMiddleware.js` also accepts `Authorization: Bearer <token>`.

## 5. Security Controls
- Rate limiting (`authRateLimiter`: 30 requests / 15 min per IP in non-test environments).
- Generic login failure message: `"Invalid email or password"` (prevents user enumeration).
- Deactivated accounts (`isActive: false`) are blocked at both login and middleware verification.

## 6. Viva Questions
- **Q: Why store the JWT in an `HttpOnly` cookie instead of `localStorage`?**
  - **A:** `localStorage` is readable by any JavaScript running on the page (vulnerable to XSS). `HttpOnly` cookies are inaccessible to client-side JavaScript and are automatically sent by the browser on same-site/CORS credentialed requests.
