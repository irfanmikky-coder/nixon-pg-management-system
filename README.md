# NIXON PG – Single Property Room Booking & Management System

**NIXON PG** is a full-stack, production-minded web application built exclusively for **one physical Paying Guest (PG) building: Nixon PG** (5 Floors, 25 Rooms, 80 Beds). It provides a public discovery portal, a Customer self-service portal, and a comprehensive Admin management dashboard backed by Node.js, Express.js, MongoDB (Mongoose), and React.

---

## Screenshots

> **Note:** Placeholder references below can be replaced with live UI screenshots once captured during local demonstration.
>
> - Public Home & Live Availability Overview (`docs/screenshots/home-placeholder.png`)
> - Room Browser & Bed-Level Grid (`docs/screenshots/rooms-placeholder.png`)
> - Admin Analytics Dashboard (`docs/screenshots/admin-dashboard-placeholder.png`)

---

## Main Features

- **Single-Property Focus:** Strictly tailored to Nixon PG with **2 roles only (`ADMIN` and `CUSTOMER`)**—no multi-PG marketplace or extra staff roles.
- **Fixed Building Architecture:** 5 floors (`101–105` through `501–505`), 25 rooms, and 80 beds (`2 + 2 + 3 + 4 + 5 = 16 beds/floor`).
- **Real-Time Bed-Level Availability:** Single centralized `availabilityService` computes `totalBeds`, `occupiedBeds`, `reservedBeds`, `availableBeds`, and `AVAILABLE | FULL | MAINTENANCE | INACTIVE` statuses from active `Allocation` records.
- **Role-Based Authentication & Security:** `bcryptjs` password hashing, JWT inside `HttpOnly` cookies (with Bearer fallback for API tools), `Helmet`, `CORS`, rate limiting, `express-validator`, and MongoDB operator sanitization.
- **Customer Portal:** Browse rooms with AC/Non-AC, sharing (`2/3/4/5`), floor, and rent filters; inspect bed-level availability; submit booking requests; track or cancel pending requests; view personal allocations, rent bills, and payment receipts.
- **Admin Portal:** Complete CRUD for Floors, Rooms (including AC/Non-AC, pricing, and photo uploads), Beds, Students (with private ID document storage), Booking Approvals (atomic bed allocation), Bed Vacating, Monthly Rent Generation, Manual Payment Recording, Expenses, Maintenance, Reports, and Recharts Analytics.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, JavaScript, Vite, React Router DOM, Axios, Lucide React, Recharts, CSS3 |
| **Backend** | Node.js, Express.js, JavaScript, Mongoose, `bcryptjs`, `jsonwebtoken`, `express-validator`, `helmet`, `cors`, `morgan`, `multer`, `express-rate-limit`, `cookie-parser` |
| **Database** | MongoDB (Local / MongoDB Atlas) + `mongodb-memory-server` for isolated automated testing |
| **Testing** | Node.js native test runner (`node --test`), `supertest`, Postman collection |

---

## Architecture & Folder Structure

```text
NIXON-PG/
├── frontend/                   # React + Vite frontend application
│   ├── src/
│   │   ├── components/common/  # Reusable UI components (DataTable, Modal, RoomCard, etc.)
│   │   ├── context/            # AuthContext (HttpOnly cookie session) & ToastContext
│   │   ├── layouts/            # PublicLayout & PortalLayout
│   │   ├── pages/
│   │   │   ├── public/         # Home, About, Facilities, Rooms, RoomDetail, Contact
│   │   │   ├── auth/           # Shared LoginPage & Customer RegisterPage
│   │   │   ├── customer/       # CustomerDashboard, Bookings, History, Profile
│   │   │   └── admin/          # AdminDashboard + 12 management pages
│   │   ├── routes/             # ProtectedRoute (role guard)
│   │   ├── services/           # Axios API client
│   │   └── styles/             # Global CSS design system
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # Node.js + Express + Mongoose REST API
│   ├── config/                 # environment.js & db.js
│   ├── controllers/            # Route handlers (12 controllers)
│   ├── middleware/             # authMiddleware, roleMiddleware, validate, security, upload, error
│   ├── models/                 # 11 Mongoose schemas with indexes
│   ├── routes/                 # Modular REST routers
│   ├── seeders/                # Idempotent building, Admin, and optional demo seeders
│   ├── services/               # availabilityService, allocationService, rentService, dashboardService
│   ├── tests/                  # Automated integration tests & Postman collection
│   ├── uploads/                # rooms/ (public), documents/ & receipts/ (private)
│   ├── logs/                   # Structured JSON runtime & error logs
│   ├── utils/                  # ApiError, ApiResponse, asyncHandler, logger
│   ├── validators/             # express-validator request schemas
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/                       # 31 comprehensive documentation guides (00 to 30)
├── .gitignore
├── package.json                # Root helper scripts
└── README.md
```

---

## Setup & Running Locally (Windows 11 / macOS / Linux)

### 1. Prerequisites
- Node.js `v20+` and npm `v10+`
- MongoDB Community Server (local `mongodb://127.0.0.1:27017`) OR a MongoDB Atlas connection string

### 2. Install Dependencies
```powershell
npm run install:all
```
Or separately:
```powershell
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure Environment Variables
Copy `.env.example` files into `.env` (never commit real `.env` files):
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```
Edit `backend\.env` with your `MONGODB_URI`, a strong `JWT_SECRET`, and initial `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### 4. Seed Database
Seed the 5 floors, 25 rooms, 80 beds, and initial Admin account:
```powershell
npm run seed
```
Optional — also seed clearly fictional demo customers, allocations, bookings, rent records, expenses, and maintenance:
```powershell
npm run seed:demo
```

### 5. Run Backend & Frontend
Terminal 1 (Backend API on port `5000`):
```powershell
npm run dev:backend
```
Terminal 2 (Frontend Vite dev server on port `5173`):
```powershell
npm run dev:frontend
```

### 6. Run Automated Tests & Frontend Build
```powershell
npm test
npm run build:frontend
```

---

## Documentation Index

All 31 technical, verification, and viva-preparation guides live under [`docs/`](docs):
- [00_PROJECT_OVERVIEW.md](docs/00_PROJECT_OVERVIEW.md) — Vision, scope, and objectives
- [01_REQUIREMENTS.md](docs/01_REQUIREMENTS.md) — Functional, non-functional, and use cases
- [02_SYSTEM_ARCHITECTURE.md](docs/02_SYSTEM_ARCHITECTURE.md) — Architecture & request flow
- [03_SYSTEM_DESIGN.md](docs/03_SYSTEM_DESIGN.md) — Workflows & UML diagrams
- [04_DATABASE_DESIGN.md](docs/04_DATABASE_DESIGN.md) — Schemas, indexes & ER diagram
- [05_MONGODB_INTEGRATION.md](docs/05_MONGODB_INTEGRATION.md) — Mongoose connection & health checks
- [06_DATABASE_SEEDING.md](docs/06_DATABASE_SEEDING.md) — Idempotent seeding & reset safety
- [07_AUTHENTICATION_FLOW.md](docs/07_AUTHENTICATION_FLOW.md) — Registration, login, bcrypt & JWT
- [08_AUTHORIZATION_AND_MIDDLEWARE.md](docs/08_AUTHORIZATION_AND_MIDDLEWARE.md) — Middleware pipeline & RBAC
- [09_API_DOCUMENTATION.md](docs/09_API_DOCUMENTATION.md) — Full REST endpoint reference
- [10_CRUD_OPERATIONS.md](docs/10_CRUD_OPERATIONS.md) — CRUD patterns for every resource
- [11_FLOOR_ROOM_BED_MANAGEMENT.md](docs/11_FLOOR_ROOM_BED_MANAGEMENT.md) — Building hierarchy & availability rules
- [12_CUSTOMER_MODULE.md](docs/12_CUSTOMER_MODULE.md) — Customer discovery, filters & requests
- [13_ADMIN_MODULE.md](docs/13_ADMIN_MODULE.md) — Admin operations & workflows
- [14_BOOKING_AND_ALLOCATION_FLOW.md](docs/14_BOOKING_AND_ALLOCATION_FLOW.md) — Approval, concurrency & vacating
- [15_RENT_AND_PAYMENT_MANAGEMENT.md](docs/15_RENT_AND_PAYMENT_MANAGEMENT.md) — Billing, partial payments & receipts
- [16_EXPENSE_AND_MAINTENANCE.md](docs/16_EXPENSE_AND_MAINTENANCE.md) — Expenses & repair tracking
- [17_DASHBOARD_AND_ANALYTICS.md](docs/17_DASHBOARD_AND_ANALYTICS.md) — Aggregations, KPIs & Recharts
- [18_FILE_HANDLING.md](docs/18_FILE_HANDLING.md) — Multer uploads & path traversal safety
- [19_VALIDATION_AND_ERROR_HANDLING.md](docs/19_VALIDATION_AND_ERROR_HANDLING.md) — Validators & centralized errors
- [20_SECURITY_GUIDELINES.md](docs/20_SECURITY_GUIDELINES.md) — Defense-in-depth & data privacy
- [21_TESTING_GUIDE.md](docs/21_TESTING_GUIDE.md) — Automated tests & Postman guide
- [22_SETUP_AND_INSTALLATION.md](docs/22_SETUP_AND_INSTALLATION.md) — Step-by-step setup (Windows 11)
- [23_ENVIRONMENT_VARIABLES.md](docs/23_ENVIRONMENT_VARIABLES.md) — Every env var explained
- [24_GIT_AND_GITHUB_WORKFLOW.md](docs/24_GIT_AND_GITHUB_WORKFLOW.md) — Branching & collaboration
- [25_SIX_MEMBER_TEAM_DIVISION.md](docs/25_SIX_MEMBER_TEAM_DIVISION.md) — 6-member module ownership
- [26_VIVA_EXPLANATION.md](docs/26_VIVA_EXPLANATION.md) — Viva walkthrough & Q&A
- [27_USER_MANUAL.md](docs/27_USER_MANUAL.md) — Admin & Customer guide
- [28_FUTURE_ENHANCEMENTS.md](docs/28_FUTURE_ENHANCEMENTS.md) — Roadmap beyond current release
- [29_END_TO_END_VERIFICATION.md](docs/29_END_TO_END_VERIFICATION.md) — Live MongoDB Atlas E2E verification report
- [30_FINAL_PRODUCTION_AUDIT.md](docs/30_FINAL_PRODUCTION_AUDIT.md) — Final production-readiness audit

---

## Six-Member Team Division

1. **Member 1:** Authentication, registration, login, JWT, bcrypt, and middleware
2. **Member 2:** Floor, room, bed management and Mongoose schemas
3. **Member 3:** Customer portal, room discovery, filtering, and availability UI
4. **Member 4:** Booking requests, student/resident management, and bed allocation
5. **Member 5:** Rent billing, manual payments, expenses, and maintenance
6. **Member 6:** Admin dashboard analytics, reports, automated testing, and integration

---

## Project Status

- **Backend REST API & Automated Tests:** Implemented and verified (`20/20` automated integration tests passing via `npm test --prefix backend` with `mongodb-memory-server`).
- **MongoDB Atlas & Database Seeding:** Connected to MongoDB Atlas, seeded idempotently with **5 floors, 25 rooms, 80 beds, and 1 Admin account**, and verified across `27/27` live API & business-rule assertions ([`docs/29_END_TO_END_VERIFICATION.md`](docs/29_END_TO_END_VERIFICATION.md)).
- **React Frontend & Production Build:** Implemented with mobile-responsive CSS/layouts and verified via `npm run build --prefix frontend` (`vite build`).
- **Production-Readiness Audit:** Completed ([`docs/30_FINAL_PRODUCTION_AUDIT.md`](docs/30_FINAL_PRODUCTION_AUDIT.md)); automated Chrome DevTools UI inspection remains pending manual browser walkthrough.
