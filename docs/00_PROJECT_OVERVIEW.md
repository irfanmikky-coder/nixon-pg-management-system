# 00 – Project Overview: NIXON PG

## 1. Introduction & Purpose
**NIXON PG – Single Property Room Booking and Management System** is a full-stack web application built to digitize and streamline every operational workflow inside **one physical Paying Guest accommodation building: Nixon PG**.

Unlike generic multi-property marketplaces, Nixon PG focuses exclusively on one building with **5 floors, 25 rooms, and 80 beds**, connecting **one Admin (PG owner)** and **Customers (prospective or current residents)**.

## 2. Problem Statement
Traditional PG accommodations often track room availability, student details, rent payments, and maintenance issues in paper registers or disconnected spreadsheets. This causes:
- Inaccurate bed availability counts and risk of double-allocating the same bed.
- Slow responses to prospective tenants asking about AC/Non-AC rooms and sharing options.
- Missed or duplicated monthly rent bills and unorganized partial-payment tracking.
- Lack of visibility into monthly expenses, maintenance costs, and overall occupancy.

## 3. Objectives
1. Provide real-time, bed-level room availability across all 5 floors (25 rooms, 80 beds).
2. Enforce strict separation between **ADMIN** and **CUSTOMER** roles at both API and UI levels.
3. Prevent double bed allocations using atomic database updates and partial unique indexes.
4. Automate monthly rent generation without duplicates while supporting manual full/partial payments.
5. Track building expenses, maintenance tickets, and live occupancy/financial analytics.

## 4. Scope & Boundaries
- **In Scope:** Single building (Nixon PG), two roles (`ADMIN`, `CUSTOMER`), public room browsing, customer booking requests, admin approval & bed allocation, rent & manual payment tracking, expenses, maintenance, and owner reports.
- **Explicitly Out of Scope:** Multi-PG marketplaces, multiple PG owner registrations, extra staff/warden roles, and online payment gateway integrations.

## 5. Users
1. **Admin (`ADMIN`):** Nixon PG owner who configures rooms/pricing, reviews booking requests, allocates/vacates beds, manages residents, generates rent, records payments, and monitors expenses, maintenance, and analytics.
2. **Customer (`CUSTOMER`):** Prospective or current resident who browses rooms, filters by AC/Non-AC, sharing capacity, and rent, submits booking requests, tracks request status, and views personal allocation and rent history.

## 6. Relevant Code References
- Backend entry & routing: [`backend/app.js`](../backend/app.js)
- Building seed configuration: [`backend/seeders/seedConfig.js`](../backend/seeders/seedConfig.js)
- Frontend application router: [`frontend/src/App.jsx`](../frontend/src/App.jsx)

## 7. Viva Questions & Answers
- **Q: Why is Nixon PG restricted to a single property and two roles?**
  - **A:** Because Nixon PG represents one real-world PG building managed directly by its owner (`ADMIN`) serving residents (`CUSTOMER`). Limiting roles and scope eliminates unnecessary complexity and protects resident privacy.
- **Q: How many rooms and beds exist in the initial Nixon PG setup?**
  - **A:** 5 floors × 5 rooms = 25 rooms; each floor has `2 + 2 + 3 + 4 + 5 = 16` beds, totaling 80 beds.
