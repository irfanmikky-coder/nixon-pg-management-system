# 21 – Testing Guide

## 1. Purpose
Documents how to run the automated integration test suite, inspect test coverage, and perform manual API & UI testing.

## 2. Automated Integration Test Suite (`backend/tests/nixonPg.test.js`)
Uses Node's built-in test runner (`node --test`), `supertest`, and `mongodb-memory-server` (or `TEST_MONGODB_URI` if provided). Never touches your development or production database!

Run from project root or `backend/`:
```powershell
npm test
```

### Verified Test Cases (20 Tests Across 7 Feature Suites)
1. **Seeding & Building Structure:** Verifies 5 floors, 25 rooms, 80 beds, 1 admin, idempotency on repeat runs, and `/api/health`.
2. **Auth & Role Security:** Customer registration, ignoring `role: 'ADMIN'` elevation, 409 duplicate email, invalid password 401, inactive user 401, invalid/missing JWT 401, Admin login.
3. **Rooms & Privacy:** AC/Sharing filtering and ensuring no private resident fields leak on public endpoints; capacity mismatch rejection (422).
4. **Booking, Allocation & Concurrency:** PENDING request does not reduce available beds; customer cannot approve own request (403); customer cannot read another customer's request (403); Admin approval atomically allocates bed; double allocation rejected (409); invalid room/bed mismatch rejected (400); deleting occupied room rejected (409); booking a FULL room rejected (400).
5. **Rent & Payments:** Duplicate-safe monthly rent generation; partial payment updates balance & status (`PARTIAL`); overpayment rejected (400); final payment transitions status to `PAID`.
6. **RBAC & Vacating:** Customer blocked (`403`) on all Admin endpoints; Admin vacates bed and restores availability.
7. **Expenses, Maintenance, Dashboards & Demo Seeding:** Admin Expense/Maintenance CRUD, Admin/Customer dashboard payloads, and idempotent demo seeding.

## 3. Manual API Testing with Postman
Import [`backend/tests/NixonPG.postman_collection.json`](../backend/tests/NixonPG.postman_collection.json), set `baseUrl = http://localhost:5000/api`, run Login, and copy the returned `token` into the `token` collection variable.
