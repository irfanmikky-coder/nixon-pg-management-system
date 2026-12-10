# 19 – Validation and Error Handling

## 1. Purpose
Documents centralized input validation (`express-validator`), custom `ApiError` classes, and the Express error middleware (`backend/middleware/errorMiddleware.js`).

## 2. Consistent JSON Error Format
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please enter a valid email address" }
  ]
}
```

## 3. HTTP Status Codes Used
- `200 OK` / `201 Created` — Successful reads and resource creation.
- `400 Bad Request` — Invalid ObjectId (`CastError`), invalid state transitions, or overpayment.
- `401 Unauthorized` — Missing, expired, or invalid JWT, or inactive user.
- `403 Forbidden` — Role mismatch or accessing another customer's private record.
- `404 Not Found` — Record or route does not exist.
- `409 Conflict` — Duplicate email/room/rent (`11000`), double bed allocation, or deleting occupied resources.
- `422 Unprocessable Entity` — `express-validator` or Mongoose `ValidationError` failures.
- `429 Too Many Requests` — Rate limiter triggered.
- `500 Internal Server Error` — Unexpected failures (stack traces hidden in production).
