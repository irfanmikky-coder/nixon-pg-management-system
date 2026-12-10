# 13 – Admin Module

## 1. Purpose
Documents all capabilities available exclusively to the Nixon PG Owner (`ADMIN` role) inside `/admin/*`.

## 2. Admin Portal Modules (`frontend/src/pages/admin/`)
1. **Admin Dashboard (`AdminDashboard.jsx`):** 14 real-time KPI cards + 5 Recharts charts.
2. **Floor Management (`FloorManagementPage.jsx`):** Add, edit, and safely delete floors.
3. **Room Management (`RoomManagementPage.jsx`):** Edit AC/Non-AC, monthly rent per bed, maintenance flag, and upload/delete room photos.
4. **Bed Management (`BedManagementPage.jsx`):** View all 80 beds, filter by status, mark beds `MAINTENANCE` or `RESERVED`.
5. **Student Management (`StudentManagementPage.jsx`):** Register residents, search/filter, deactivate residents, and upload/download confidential ID documents.
6. **Booking Requests (`BookingRequestsPage.jsx`):** Approve requests with bed selection (atomic allocation) or reject with a reason.
7. **Bed Allocations (`AllocationManagementPage.jsx`):** Directly allocate beds to unallocated students and vacate active allocations.
8. **Rent Records (`RentManagementPage.jsx`):** Bulk-generate monthly rent bills and adjust balances.
9. **Payments (`PaymentManagementPage.jsx`):** Record manual CASH/UPI/BANK_TRANSFER payments and print receipts.
10. **Expenses (`ExpenseManagementPage.jsx`):** Track and void building expenses.
11. **Maintenance (`MaintenanceManagementPage.jsx`):** Track repair tickets by priority and room.
12. **Reports & Settings (`ReportsPage.jsx`, `SettingsPage.jsx`):** Print reports, export CSV, and inspect property configuration.
