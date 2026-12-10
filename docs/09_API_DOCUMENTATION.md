# 09 – REST API Documentation

**Base URL:** `/api`  
**Standard Success Envelope:** `{ "success": true, "message": "...", "data": ..., "pagination": { ... } }`  
**Standard Error Envelope:** `{ "success": false, "message": "...", "errors": [] }`

## 1. Health & Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & MongoDB connection health |
| `POST` | `/api/auth/register` | Public | Register new `CUSTOMER` |
| `POST` | `/api/auth/login` | Public | Shared login (`ADMIN` or `CUSTOMER`) |
| `POST` | `/api/auth/logout` | Public | Clear `nixon_token` cookie |
| `GET` | `/api/auth/me` | Auth | Get current authenticated user |

## 2. Floors, Rooms & Beds
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/floors` | Public | List floors with room/bed counts |
| `GET` | `/api/floors/:id` | Public | Single floor + rooms |
| `POST/PUT/DELETE` | `/api/floors`, `/api/floors/:id` | `ADMIN` | Create, update, or delete floor |
| `GET` | `/api/rooms` & `/api/rooms/availability` | Public | Filter, sort, paginate rooms with live bed counts |
| `GET` | `/api/rooms/:id` | Public | Single room with bed-level availability |
| `POST/PUT/DELETE` | `/api/rooms`, `/api/rooms/:id` | `ADMIN` | Manage rooms & pricing/AC |
| `POST/DELETE` | `/api/rooms/:id/images` | `ADMIN` | Upload or remove room photos |
| `GET` | `/api/rooms/:roomId/beds` | `ADMIN` | List beds in a room |
| `GET/POST/PUT/DELETE` | `/api/beds`, `/api/beds/:id` | `ADMIN` | Manage individual beds |

**Filter Query Example:**
`GET /api/rooms/availability?sharingType=3&airConditioning=AC&availableOnly=true&minRent=5000&maxRent=10000&sortBy=rentPerBed&sortOrder=asc&page=1&limit=10`

## 3. Customers / Students
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET / PUT` | `/api/customers/me` | `CUSTOMER` / Auth | View or update own profile |
| `GET/POST/PUT/DELETE` | `/api/customers`, `/api/customers/:id` | `ADMIN` | Manage resident/student records |
| `POST / GET` | `/api/customers/:id/document` | `ADMIN` | Upload or download private ID document |

## 4. Bookings & Allocations
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Auth | Submit booking request for available room |
| `GET` | `/api/bookings/my` | Auth | Customer's own booking requests |
| `GET` | `/api/bookings` | `ADMIN` | List all booking requests |
| `GET` | `/api/bookings/:id` | `ADMIN` / Owner | View single booking request |
| `PATCH` | `/api/bookings/:id/approve` | `ADMIN` | Approve & atomically allocate bed |
| `PATCH` | `/api/bookings/:id/reject` | `ADMIN` | Reject with `rejectionReason` |
| `PATCH` | `/api/bookings/:id/cancel` | Owner / `ADMIN` | Cancel `PENDING` request |
| `GET` | `/api/allocations/my` | Auth | Customer's own allocations |
| `GET / POST` | `/api/allocations` | `ADMIN` | List all or create direct allocation |
| `GET` | `/api/allocations/:id` | `ADMIN` / Owner | Allocation details |
| `PATCH` | `/api/allocations/:id/vacate` | `ADMIN` | Vacate active allocation |

## 5. Rent, Payments, Expenses, Maintenance & Dashboards
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/rent-records/my` | Auth | Customer's own rent bills |
| `GET / POST` | `/api/rent-records` | `ADMIN` | List or manually create rent bill |
| `POST` | `/api/rent-records/generate` | `ADMIN` | Bulk-generate monthly bills (duplicate-safe) |
| `PUT` | `/api/rent-records/:id` | `ADMIN` | Adjust rent amount/notes |
| `GET` | `/api/rent-records/summary` | `ADMIN` | Aggregated rent status totals |
| `GET` | `/api/payments/my` | Auth | Customer's own payment receipts |
| `GET / POST` | `/api/payments` | `ADMIN` | List or manually record payment |
| `GET/POST/PUT/DELETE` | `/api/expenses` | `ADMIN` | Expense tracking & voiding |
| `GET/POST/PUT/DELETE` | `/api/maintenance` | `ADMIN` | Maintenance ticket tracking |
| `GET` | `/api/dashboard/public` | Public | Nixon PG summary stats |
| `GET` | `/api/dashboard/customer` | `CUSTOMER` | Customer portal summary |
| `GET` | `/api/dashboard/admin` | `ADMIN` | Owner KPIs & Recharts series |

## 6. Postman Collection
Import [`backend/tests/NixonPG.postman_collection.json`](../backend/tests/NixonPG.postman_collection.json) into Postman for instant testing.
