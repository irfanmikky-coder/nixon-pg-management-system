# NIXON PG — Room Booking & Property Management System

A full-stack web application for managing a single Paying Guest (PG) property. NIXON PG brings room discovery, bed availability, booking requests, resident records, rent collection, expenses, and maintenance workflows into one system.

> **Project type:** Individually developed full-stack project  
> **Developer:** Vanipenta Irfan  
> **Scope:** One PG property · 5 floors · 25 rooms · 80 beds  
> **Application roles:** `ADMIN` and `CUSTOMER`

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Run Locally](#run-locally)
- [Testing](#testing)
- [Security](#security)
- [Documentation](#documentation)
- [Project Ownership](#project-ownership)
- [Current Project Status](#current-project-status)

---

## Overview

NIXON PG is designed for one physical PG building rather than a multi-property marketplace. It provides two role-based experiences:

- **Customer portal:** Explore rooms, check bed-level availability, submit booking requests, and view personal allocations and rent information.
- **Admin portal:** Manage the building, rooms, beds, residents, booking approvals, rent, payments, expenses, maintenance, and reports.

The building seed configuration contains 5 floors, 25 rooms, and 80 beds. Room configurations support AC/non-AC options and sharing capacities of 2, 3, 4, or 5.

## Key Features

### Customer experience
- Browse rooms and filter by floor, AC/non-AC, sharing capacity, and rent.
- View room and bed-level availability.
- Submit booking requests and track or cancel pending requests.
- View personal allocation, rent bills, and payment history.

### Admin management
- Manage floors, rooms, beds, and room pricing.
- Manage resident records and booking requests.
- Approve booking requests and allocate beds.
- Vacate beds and maintain occupancy records.
- Generate monthly rent records and record payments.
- Track expenses and maintenance.
- View dashboards, reports, and analytics.

### Availability and business rules
- Centralized availability calculations based on active allocations.
- Bed statuses include `AVAILABLE`, `FULL`, `MAINTENANCE`, and `INACTIVE`.
- Allocation workflows are designed to prevent conflicting bed assignments.
- Rent workflows include duplicate-generation and overpayment safeguards.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, JavaScript, Vite, React Router, Axios, Recharts, Lucide React, CSS |
| Backend | Node.js, Express.js, JavaScript |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), HttpOnly cookies, bcryptjs |
| Security and validation | Helmet, CORS, express-rate-limit, express-validator, MongoDB sanitization |
| File handling | Multer |
| Testing | Node.js test runner, Supertest, mongodb-memory-server |

## Application Architecture

The application uses a React frontend that communicates with a modular Express REST API. The backend uses Mongoose to interact with MongoDB.

```text
Browser
  |
  v
React + Vite frontend
  |
  | HTTP requests (Axios)
  v
Express REST API
  |
  +--> Authentication and role middleware
  |
  +--> Controllers and services
  |
  v
Mongoose
  |
  v
MongoDB
```

The application has two authorization roles: `ADMIN` and `CUSTOMER`. Authentication uses JWT stored in HttpOnly cookies, with Bearer-token support for API tools.

## Project Structure

```text
NIXON-PG/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   └── styles/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeders/
│   ├── services/
│   ├── tests/
│   ├── uploads/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   ├── app.js
│   └── server.js
├── docs/
├── package.json
└── README.md
```

## Run Locally

### Prerequisites

- Node.js 20 or later
- npm 10 or later
- MongoDB Community Server, or a MongoDB Atlas connection string

### 1. Get the source code

```bash
git clone https://github.com/irfanmikky-coder/nixon-pg-management-system.git
cd nixon-pg-management-system
```

### 2. Install dependencies

From the project root:

```bash
npm run install:all
```

Alternatively, install each application separately:

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure environment variables

Create local environment files from the examples:

**Windows PowerShell**
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

**macOS / Linux**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set the required backend values in `backend/.env`, including your MongoDB connection string and a strong JWT secret. Configure the initial admin values as described in the environment example and [environment variables guide](docs/23_ENVIRONMENT_VARIABLES.md).

Keep real `.env` files and credentials private. Do not commit secrets to Git.

### 4. Seed the database

```bash
npm run seed
```

The standard seed creates the building structure (5 floors, 25 rooms, and 80 beds) and the initial admin account. Optional fictional demo data can be added with:

```bash
npm run seed:demo
```

### 5. Start the applications

Open two terminals from the project root.

**Terminal 1 — Backend API**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend**
```bash
npm run dev:frontend
```

The configured local development ports are:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

### 6. Build the frontend

```bash
npm run build:frontend
```

## Testing

Run the backend automated test suite from the project root:

```bash
npm test
```

The backend tests use Node.js's built-in test runner, Supertest, and mongodb-memory-server for isolated test database execution.

The project verification records document:
- **20/20** backend automated integration tests passing.
- **27/27** live API and business-rule verification assertions passing during the documented MongoDB Atlas verification.
- Successful frontend production build.

See [End-to-End Verification](docs/29_END_TO_END_VERIFICATION.md) for the recorded verification details. Re-run the commands above in your own environment to confirm the current checkout.

## Security

Security-related implementation includes:
- Password hashing with bcryptjs.
- JWT authentication using HttpOnly cookies.
- Role-based access control for admin and customer routes.
- Helmet security headers.
- CORS configuration and rate limiting.
- Request validation and MongoDB operator sanitization.
- Private handling for identity documents and receipts.

Review [Security Guidelines](docs/20_SECURITY_GUIDELINES.md) before configuring or operating the application.

## Documentation

The `docs/` directory contains project requirements, architecture, database design, authentication, API details, workflows, setup instructions, testing guidance, user documentation, and verification reports.

Useful starting points:

- [Project Overview](docs/00_PROJECT_OVERVIEW.md)
- [System Architecture](docs/02_SYSTEM_ARCHITECTURE.md)
- [Database Design](docs/04_DATABASE_DESIGN.md)
- [API Documentation](docs/09_API_DOCUMENTATION.md)
- [Booking and Allocation Flow](docs/14_BOOKING_AND_ALLOCATION_FLOW.md)
- [Security Guidelines](docs/20_SECURITY_GUIDELINES.md)
- [Testing Guide](docs/21_TESTING_GUIDE.md)
- [Setup and Installation](docs/22_SETUP_AND_INSTALLATION.md)
- [Environment Variables](docs/23_ENVIRONMENT_VARIABLES.md)
- [Project Ownership](docs/25_PROJECT_OWNERSHIP.md)
- [End-to-End Verification](docs/29_END_TO_END_VERIFICATION.md)
- [Final Production Audit](docs/30_FINAL_PRODUCTION_AUDIT.md)

## Project Ownership

NIXON PG was independently designed and developed by **Vanipenta Irfan**.

Individual project work included frontend development, REST API implementation, database integration, authentication and authorization, room and bed management workflows, rent and payment features, testing, and technical documentation.

## Current Project Status

- Core frontend and backend features are implemented.
- Backend automated tests and frontend build have been run successfully, as recorded in the project verification documents.
- MongoDB Atlas seeding and live API verification are documented.
- The production-readiness audit is documented; automated Chrome DevTools UI inspection was still pending the manual browser walkthrough at the time of that audit.
- The project is intended to be run locally using the instructions above. No hosted demo is provided in this README.

---

**Developer:** [Vanipenta Irfan](https://github.com/irfanmikky-coder)  
**GitHub:** [irfanmikky-coder](https://github.com/irfanmikky-coder)
