# 05 – MongoDB Integration

## 1. Purpose
Explains how the backend connects to MongoDB via Mongoose, enforces startup safety, exposes `/api/health`, and supports both local MongoDB and MongoDB Atlas.

## 2. Connection Configuration (`backend/config/db.js`)
- Reads `MONGODB_URI` from `backend/config/environment.js`.
- Refuses to start the Express HTTP server if `MONGODB_URI` or `JWT_SECRET` is missing (`validateRuntimeEnv()` in `backend/server.js`).
- Registers Mongoose lifecycle listeners (`connected`, `disconnected`, `error`) and logs safely without ever printing connection strings or credentials.
- Implements graceful shutdown on `SIGINT` and `SIGTERM` (`disconnectDB()`).

## 3. Health Endpoint (`GET /api/health`)
Located in `backend/app.js`:
```json
{
  "success": true,
  "message": "Nixon PG API is operational",
  "data": {
    "server": "UP",
    "database": "connected",
    "connected": true,
    "version": "1.0.0",
    "timestamp": "2026-12-10T08:30:00.000Z"
  }
}
```
Returns HTTP `200` when connected and `503` if disconnected, without exposing database hostnames or credentials.

## 4. Local MongoDB vs MongoDB Atlas
- **Local:** `MONGODB_URI=mongodb://127.0.0.1:27017/nixon_pg`
- **MongoDB Atlas:** `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nixon_pg?retryWrites=true&w=majority`

## 5. Troubleshooting
- **`ECONNREFUSED 127.0.0.1:27017`:** Start the MongoDB Windows service (`net start MongoDB` in an elevated prompt) or switch to a MongoDB Atlas URI.
- **`Authentication failed`:** Check URL-encoded special characters in Atlas password and IP whitelist in Atlas Network Access.
