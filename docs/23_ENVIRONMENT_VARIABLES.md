# 23 – Environment Variables

## 1. Purpose
Explains every environment variable in `backend/.env.example` and `frontend/.env.example` without exposing real secrets.

## 2. Backend Variables (`backend/.env.example`)
| Variable | Purpose | Example Placeholder |
|---|---|---|
| `PORT` | Express HTTP port | `5000` |
| `NODE_ENV` | Runtime mode (`development`, `production`, `test`) | `development` |
| `MONGODB_URI` | Local or Atlas MongoDB connection string | `mongodb://127.0.0.1:27017/nixon_pg` |
| `JWT_SECRET` | Secret key used to sign/verify JWTs (min 32 random chars) | `replace_with_a_strong_random_jwt_secret` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |
| `ADMIN_NAME` | Initial Nixon PG Owner display name (seed only) | `Nixon PG Owner` |
| `ADMIN_EMAIL` | Initial Admin login email (seed only) | `admin@nixonpg.example.com` |
| `ADMIN_PASSWORD` | Initial Admin password (min 8 chars, seed only) | `ReplaceWithStrongAdminPassword!` |
| `UPLOAD_DIR` | Relative folder for Multer uploads | `uploads` |
| `COOKIE_SECURE` | Send cookie over HTTPS only (`true` in prod) | `false` |
| `COOKIE_SAME_SITE` | Cookie SameSite policy (`lax` or `strict`) | `lax` |

## 3. Frontend Variables (`frontend/.env.example`)
| Variable | Purpose | Example Placeholder |
|---|---|---|
| `VITE_API_BASE_URL` | API base URL (`/api` when using Vite proxy) | `/api` |
| `VITE_APP_NAME` | Brand title | `NIXON PG` |

## 4. Security Guidance
- **Never commit `.env` files to Git.** `.gitignore` explicitly excludes `.env`, `backend/.env`, and `frontend/.env`.
- Always rotate `JWT_SECRET` and Admin passwords before deploying to production.
