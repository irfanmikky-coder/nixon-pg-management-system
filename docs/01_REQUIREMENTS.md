# 01 – System Requirements

## 1. Purpose
This document defines the functional requirements, non-functional requirements, hardware/software prerequisites, and core use cases for **NIXON PG**.

## 2. Functional Requirements
### 2.1 Public & Authentication
- Visitors can view Nixon PG home, about, facilities, contact details, and live room availability without logging in.
- Customers can publicly register (`POST /api/auth/register`); public registration always assigns `CUSTOMER`.
- Both `ADMIN` and `CUSTOMER` use one shared login page (`POST /api/auth/login`) and are routed to their respective portals.

### 2.2 Customer Module
- Browse and filter Nixon PG rooms by AC/Non-AC, sharing (`2/3/4/5`), floor (`1–5`), min/max rent, room number search, and `availableOnly`.
- View bed-level availability inside a room (`AVAILABLE`, `OCCUPIED`, `RESERVED`, `MAINTENANCE`).
- Submit booking requests for rooms that have available beds (`PENDING` status).
- Cancel `PENDING` booking requests and view personal allocations, rent bills, and payment receipts.

### 2.3 Admin Module
- Full CRUD for Floors, Rooms (including AC/Non-AC, monthly rent, photos), and Beds.
- Register and manage Students/Residents, including secure private identity document uploads.
- Approve booking requests (atomically allocating an available bed) or reject with a reason.
- Directly allocate beds to students and vacate active allocations.
- Generate monthly rent bills without duplicates, record full/partial manual payments, and issue receipts.
- Manage expenses, maintenance tickets, owner reports, and dashboard analytics.

## 3. Non-Functional Requirements
- **Security:** `bcryptjs` hashing, JWT in `HttpOnly` cookies, role-based middleware, rate limiting, input validation, and NoSQL operator sanitization.
- **Data Integrity:** Partial unique index prevents double active allocation on a bed; compound unique index prevents duplicate monthly rent records.
- **Performance:** Server-side filtering, sorting, pagination, and MongoDB indexes for fast lookups.
- **Usability:** Responsive layout for desktop, tablet, and mobile with loading skeletons, empty states, and toast alerts.

## 4. Hardware & Software Requirements
- **Development/Server:** Node.js `v20+`, MongoDB `6+` (or Atlas), 4 GB+ RAM, Windows 11 / macOS / Linux.
- **Client Browser:** Modern Chrome, Edge, Firefox, or Safari.

## 5. Core Use Cases
| Use Case | Actor | Trigger | Outcome |
|---|---|---|---|
| UC-01 Browse Rooms | Visitor / Customer | Open `/rooms` | Filtered list of Nixon PG rooms with real-time bed counts |
| UC-02 Submit Request | Customer | Submit booking form on `/rooms/:id` | `BookingRequest` created with `PENDING` status |
| UC-03 Approve & Allocate | Admin | Click Approve on `/admin/bookings` | Bed atomically marked `OCCUPIED`, `Allocation` set `ACTIVE` |
| UC-04 Record Payment | Admin | Submit payment on `/admin/payments` | `Payment` created, `RentRecord` updated (`PARTIAL` or `PAID`) |
| UC-05 Vacate Bed | Admin | Click Vacate on `/admin/allocations` | `Allocation` set `VACATED`, bed restored to `AVAILABLE` |

## 6. Viva Questions
- **Q: What is the difference between functional and non-functional requirements?**
  - **A:** Functional requirements describe *what* the system does (e.g., approve bookings, generate rent), while non-functional requirements describe *how well* it performs (security, availability calculation speed, responsiveness).
