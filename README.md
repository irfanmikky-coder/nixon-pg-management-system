# NIXON PG — Room Booking & Property Management System

NIXON PG is a full-stack web application for managing a single Paying Guest (PG) property. It brings room discovery, bed availability, booking requests, resident records, rent collection, expenses, and maintenance workflows into one system.

> **Project type:** Individually developed full-stack project  
> **Developer:** Vanipenta Irfan  
> **Property scope:** 1 PG building · 5 floors · 25 rooms · 80 beds  
> **User roles:** `ADMIN` and `CUSTOMER`

This repository contains the application source code and technical documentation. The project is intended to be run locally; a hosted demo is not currently provided.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Run the Application](#run-the-application)
- [Testing and Verification](#testing-and-verification)
- [Security](#security)
- [Documentation](#documentation)
- [Project Ownership](#project-ownership)
- [Project Status](#project-status)

---

## Overview

NIXON PG is built for one physical PG building, not a multi-property marketplace. It provides two role-based experiences:

- **Customer portal:** Browse rooms, check bed-level availability, submit booking requests, and view personal allocations and rent information.
- **Admin portal:** Manage floors, rooms, beds, residents, booking approvals, rent, payments, expenses, maintenance, and reports.

The seeded building configuration contains 5 floors, 25 rooms, and 80 beds. Rooms support AC and non-AC options, with sharing capacities of 2, 3, 4, or 5.

## Application Screenshots

The following screenshots show the public experience and the main customer and admin workflows. The resident allocation example has been redacted before publication.

### Public experience

![NIXON PG public homepage](docs/01-public-homepage.webp)

![NIXON PG sign-in page](docs/02-login-page.webp)

### Customer portal

![Customer dashboard](docs/03-customer-dashboard.webp)

### Admin portal

![Admin dashboard](docs/04-admin-dashboard.webp)

![Room management](docs/05-room-management.webp)

![Bed management](docs/06-bed-management.webp)

![Bed allocations with personal details redacted](docs/07-bed-allocations-redacted.webp)

---

## Key Features

### Customer experience
- Browse and filter rooms by floor, AC/non-AC, sharing capacity, and rent.
- View room and individual bed availability.
- Submit booking requests and track or cancel pending requests.
- View personal allocations, rent bills, and payment history.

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
- Allocation workflows include safeguards against conflicting bed assignments.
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

The React frontend communicates with a modular Express REST API. The backend uses Mongoose to interact with MongoDB.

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

Authentication uses JWTs stored in HttpOnly cookies, with Bearer-token support for API tools. Access is separated between the `ADMIN` and `CUSTOMER` roles.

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

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm 10 or later
- MongoDB Community Server, or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone https://github.com/irfanmikky-coder/nixon-pg-management-system.git
cd nixon-pg-management-system
```

### 2. Install dependencies

Run this command from the project root:

```bash
npm run install:all
```

Alternatively, install the frontend and backend dependencies separately:

```bash
npm install --prefix backend
npm install --prefix frontend
```

## Environment Configuration

Create local environment files from the example files.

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

Configure the values in `backend/.env`:

- `MONGODB_URI`: your local MongoDB URI or MongoDB Atlas connection string.
- `JWT_SECRET`: a strong, random secret (at least 32 characters for production).
- `CLIENT_URL`: the frontend origin, normally `http://localhost:5173` for local development.
- `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`: credentials for the initial admin account created by the seed command.

The frontend example uses `VITE_API_BASE_URL=/api` for the Vite development proxy.

**Keep real `.env` files and credentials private. Never commit secrets to Git.**

## Run the Application

### 1. Seed the database

From the project root:

```bash
npm run seed
```

The standard seed creates the building structure (5 floors, 25 rooms, and 80 beds) and the initial admin account.

Optional fictional demo data can be added with:

```bash
npm run seed:demo
```

### 2. Start the backend

Open a terminal at the project root:

```bash
npm run dev:backend
```

The backend API runs on `http://localhost:5000`.

### 3. Start the frontend

Open a second terminal at the project root:

```bash
npm run dev:frontend
```

The Vite development server runs on `http://localhost:5173`.

### 4. Build the frontend

To verify the frontend production build:

```bash
npm run build:frontend
```

## Testing and Verification

Run the backend automated test suite from the project root:

```bash
npm test
```

The backend tests use Node.js's built-in test runner, Supertest, and mongodb-memory-server for isolated test database execution.

The project verification documents record:
- **20/20** backend automated integration tests passing.
- **27/27** live API and business-rule verification assertions passing during the documented MongoDB Atlas verification.
- A successful frontend production build.

These are results recorded during the documented verification runs, not a claim that the checks have been re-run on every checkout. See [End-to-End Verification](docs/29_END_TO_END_VERIFICATION.md) for details.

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

See [Project Ownership](docs/25_PROJECT_OWNERSHIP.md) for the project scope and contribution summary.

## Project Status

- Core frontend and backend features are implemented.
- Backend automated tests and the frontend build have passed in the documented verification runs.
- MongoDB Atlas seeding and live API verification are documented.
- The production-readiness audit records that an interactive Chrome DevTools UI inspection was not executed; a manual browser walkthrough remains advisable before any public launch.
- The project is documented for local setup. No hosted demo is currently provided.

---

**Developer:** [Vanipenta Irfan](https://github.com/irfanmikky-coder)  
**GitHub:** [irfanmikky-coder](https://github.com/irfanmikky-coder)
