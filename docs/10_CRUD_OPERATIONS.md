# 10 – CRUD Operations

## 1. What CRUD Means
**CRUD** stands for **Create, Read, Update, and Delete**—the four fundamental operations for persistent data in MongoDB.

## 2. CRUD Matrix Across All Nixon PG Resources
| Resource | Create | Read | Update | Delete / Deactivate |
|---|---|---|---|---|
| **Floors** | `POST /api/floors` (Admin) | `GET /api/floors` (Public) | `PUT /api/floors/:id` (Admin) | `DELETE /api/floors/:id` (Blocked if rooms exist) |
| **Rooms** | `POST /api/rooms` (Auto-creates beds) | `GET /api/rooms` (Filter/Sort/Paginate) | `PUT /api/rooms/:id` (Protects occupied capacity) | `DELETE /api/rooms/:id` (Deactivates if history exists) |
| **Beds** | `POST /api/beds` (Respects room capacity) | `GET /api/beds` (Admin) | `PUT /api/beds/:id` (Blocks invalid occupied change) | `DELETE /api/beds/:id` (Blocked if allocated) |
| **Students** | `POST /api/customers` (Admin) | `GET /api/customers` (Admin) | `PUT /api/customers/:id` (Admin) | `DELETE /api/customers/:id` (Soft-deactivate) |
| **Bookings** | `POST /api/bookings` (Customer) | `GET /api/bookings/my` / `/api/bookings` | `PATCH .../approve|reject|cancel` | Cancelled via status transition |
| **Allocations** | `POST /api/allocations` (Admin) | `GET /api/allocations/my` / `/api/allocations` | `PATCH /api/allocations/:id/vacate` | History preserved (`VACATED`) |
| **Rent Records** | `POST /api/rent-records(/generate)` | `GET /api/rent-records/my` / `/api/rent-records` | `PUT /api/rent-records/:id` | History preserved |
| **Payments** | `POST /api/payments` (Admin) | `GET /api/payments/my` / `/api/payments` | Immutable financial ledger | Preserved for audit |
| **Expenses** | `POST /api/expenses` (Admin) | `GET /api/expenses` (Admin) | `PUT /api/expenses/:id` (Admin) | `DELETE /api/expenses/:id` (Voids by default) |
| **Maintenance** | `POST /api/maintenance` (Admin) | `GET /api/maintenance` (Admin) | `PUT /api/maintenance/:id` (Admin) | `DELETE /api/maintenance/:id` (Admin) |

## 3. Sample Create Request & Validation Error
`POST /api/rooms`
```json
{
  "roomNumber": "106",
  "floorId": "6758a1b2c3d4e5f607182930",
  "sharingType": 2,
  "capacity": 2,
  "airConditioning": "AC",
  "rentPerBed": 9500
}
```
If `capacity` is `4` while `sharingType` is `2`, the backend returns HTTP `422 Unprocessable Entity`.
