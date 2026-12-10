# 29 – End-to-End Verification Report (Live MongoDB Atlas)

**Verification Date:** 2026-12-10  
**Target Database:** MongoDB Atlas (`<your-cluster>.mongodb.net`, database `nixon_pg`)  
**Backend Server:** `http://127.0.0.1:5000` (Express.js connected to Atlas)  
**Frontend Dev Server:** `http://localhost:5173` (Vite + React)  

---

## 1. Pre-Seed Safety Audit Summary

Inspected [`backend/seeders/seed.js`](../backend/seeders/seed.js), [`seedFloors.js`](../backend/seeders/seedFloors.js), [`seedRooms.js`](../backend/seeders/seedRooms.js), [`seedBeds.js`](../backend/seeders/seedBeds.js), and [`seedAdmin.js`](../backend/seeders/seedAdmin.js):
- **Idempotency:** Each seeder checks natural unique keys (`floorNumber`, `roomNumber`, `{ roomId, bedNumber }`, `email`/`role: 'ADMIN'`) before inserting.
- **Non-Destructive:** Does not drop collections, overwrite existing Admin customizations (e.g., modified AC/Non-AC or rent), or delete existing records.
- **Credential Safety:** Admin password is read from `backend/.env` (`ADMIN_PASSWORD`), hashed with `bcryptjs` (cost 12), and never printed to terminal output.

---

## 2. Live Verification Test Cases & Results

### Part A — MongoDB Atlas Connection & Seeding
| # | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 1 | Atlas connectivity & ping | Connection established to `nixon_pg` | `connected: true, state: "connected", dbName: "nixon_pg"` | **PASS** |
| 2 | Initial seed (`npm run seed --prefix backend`) | Creates 5 floors, 25 rooms, 80 beds, 1 Admin | `floors: {created:5, total:5}`, `rooms: {created:25, total:25}`, `beds: {created:80, total:80}`, `admin: {created:true}` | **PASS** |
| 3 | Repeat seed idempotency | 0 duplicates created on second run | `floors: {created:0, total:5}`, `rooms: {created:0, total:25}`, `beds: {created:0, total:80}`, `admin: {created:false}` | **PASS** |
| 4 | Direct Atlas count verification | Exact counts in Atlas collections | `floors: 5`, `rooms: 25`, `beds: 80`, `admins: 1` | **PASS** |
| 5 | `GET /api/health` | HTTP `200` with `connected: true` | HTTP `200`, `db=connected` | **PASS** |

### Part B — Authentication & Role Security (Live Atlas API)
| # | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 6 | Invalid password login rejected | HTTP `401 Unauthorized` | HTTP `401` | **PASS** |
| 7 | Admin login using `backend/.env` credentials | HTTP `200`, `role: ADMIN` | HTTP `200`, `role=ADMIN` | **PASS** |
| 8 | Customer1 registration with attempted `role: "ADMIN"` | HTTP `201`, forced `role: CUSTOMER` | HTTP `201`, `role=CUSTOMER` | **PASS** |
| 9 | Customer2 registration & Customer1 login | HTTP `201` & HTTP `200` | HTTP `201` & HTTP `200` | **PASS** |
| 10 | Logout (`POST /api/auth/logout`) | HTTP `200`, cookie cleared | HTTP `200` | **PASS** |

### Part C — Customer Workflow & Isolation (Live Atlas API)
| # | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 11 | Browse rooms (`GET /api/rooms/availability?limit=50`) | Returns all 25 rooms | HTTP `200`, `Count=25` | **PASS** |
| 12 | Filter AC, Non-AC, and 3-Sharing | Accurate filtered subsets | `AC=10`, `NON_AC=15`, `3-Share=5` | **PASS** |
| 13 | Customer1 submits booking request for Room 101 | HTTP `201`, `status: PENDING` | HTTP `201` | **PASS** |
| 14 | `PENDING` booking does NOT reduce available beds | Room 101 `availableBeds` stays `2` | `availableBeds=2` | **PASS** |
| 15 | Customer2 tries reading Customer1's booking | HTTP `403 Forbidden` | HTTP `403` | **PASS** |
| 16 | Customer1 tries accessing Admin endpoints | HTTP `403 Forbidden` | `dashboard=403`, `customers=403` | **PASS** |

### Part D — Admin Workflow & Critical Business Rules (Live Atlas API)
| # | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 17 | Admin dashboard statistics | 5 floors, 25 rooms, 80 beds | `floors=5, rooms=25, beds=80` | **PASS** |
| 18 | Admin creates, updates, and deletes temporary room | HTTP `201` (2 beds), `200`, `200` | `201`, `200` (`rentPerBed=9900`), `200` | **PASS** |
| 19 | Admin rejects Customer2's booking request | HTTP `200`, `status: REJECTED` | HTTP `200` | **PASS** |
| 20 | Admin approves Customer1's booking & allocates bed | HTTP `200`, `ACTIVE` allocation | HTTP `200` | **PASS** |
| 21 | Room 101 availability updates after allocation | `occupied=1`, `available=1` | `occupied=1, available=1` | **PASS** |
| 22 | Prevent double bed allocation on same occupied bed | HTTP `409 Conflict` | HTTP `409` | **PASS** |
| 23 | Fill Room 101 & prevent booking on `FULL` room | Allocation `201`, booking `400` | `201` & HTTP `400` | **PASS** |
| 24 | Generate monthly rent & prevent duplicate billing | Run 1 creates 2; Run 2 skips 2 | `run1=2, run2_created=0, skipped=2` | **PASS** |
| 25 | Partial payment (`4000`), overpayment (`6000`), final (`5500`) | `PARTIAL`, `400`, `PAID` | `pay1=PARTIAL`, `overpay=400`, `pay2=PAID` | **PASS** |
| 26 | Admin creates Expense & Maintenance records | HTTP `201` & `201` | `exp=201`, `maint=201` | **PASS** |
| 27 | Admin vacates both allocations & restores availability | Room 101 `availableBeds` restored to `2` | `restoredAvailable=2` | **PASS** |

### Part E — Frontend HTTP Proxy & Automated Browser Verification
| # | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 28 | Vite dev server & `/api` proxy (`http://localhost:5173/`) | HTML `200` & proxied `/api/dashboard/public` `200` (`totalBeds: 80`) | `htmlStatus: 200`, `proxyStatus: 200`, `totalBeds: 80`, `availableBeds: 80` | **PASS** |
| 29 | Production bundle build (`npm run build --prefix frontend`) | `vite build` succeeds cleanly | Built `dist/` in `5.74s` | **PASS** |
| 30 | Live Chrome DevTools UI/Console/Responsive verification | All Public, Customer, Admin pages tested interactively in Chrome | **Blocked:** Chrome remote debugging unavailable (`ENOENT: ... DevToolsActivePort`) | **NOT EXECUTED** |

---

## 3. Issues Found & Fixes Applied
1. **Duplicate `MONGODB_URI=` Prefix During Local `.env` Edit (Fixed):**
   - *Issue:* `backend/.env` initially had `MONGODB_URI=MONGODB_URI=mongodb+srv://...` after local editing.
   - *Fix:* Removed only the duplicate `MONGODB_URI=` prefix while preserving the entered password, `JWT_SECRET`, and all other variables. Atlas connection immediately succeeded afterward.
2. **Vite `localhost` vs `127.0.0.1` Loopback Binding (Observed):**
   - *Observation:* Vite dev server bound `localhost` (IPv6 `::1`), so Node `fetch('http://127.0.0.1:5173/')` returned `ECONNREFUSED` while `fetch('http://localhost:5173/')` returned HTTP `200` and proxied `/api/*` to Express cleanly. (Note: `CLIENT_URL` in `backend/.env` uses `http://localhost:5173`, matching Vite's default binding.)
3. **Browser Automation Environment Limitation (Not Code Bug):**
   - Google Chrome was not running with remote debugging enabled (`chrome://inspect/#remote-debugging` / `DevToolsActivePort` missing), so the browser subagent could not attach to Chrome to inspect rendered DOM, browser console logs, or responsive viewports.

---

## 4. Database Hygiene After Verification
- All temporary `e2e.*` test users, students, booking requests, allocations, rent records, payments, expenses, maintenance tickets, and the temporary browser test admin were cleanly removed after verification.
- MongoDB Atlas `nixon_pg` remains in a clean, seeded state: **5 floors, 25 rooms, 80 beds, and 1 Admin account**.

---

## 5. Remaining Limitations
- Interactive Chrome browser testing (console error inspection, live form clicks, Recharts SVG rendering in-browser, and mobile responsive viewport testing) was **not executed** in this environment due to the missing Chrome `DevToolsActivePort` connection.
- Automated unit/integration tests (`npm test --prefix backend`, `20/20` passing) also exist and run cleanly against `mongodb-memory-server` without touching Atlas.
