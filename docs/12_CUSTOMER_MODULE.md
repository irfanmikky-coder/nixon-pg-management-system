# 12 – Customer Module

## 1. Purpose
Covers customer registration, public & portal room discovery, multi-criteria filtering, booking request submission, request tracking/cancellation, and personal stay/rent history.

## 2. Customer Pages (`frontend/src/pages/customer/`)
- **Customer Dashboard (`CustomerDashboard.jsx`):** Shows live Nixon PG available rooms, available beds, full rooms, AC availability, Non-AC availability, active bed allocation, and recent booking requests.
- **Browse Rooms (`RoomsPreviewPage.jsx`):** Filter by `AC / NON_AC`, `2/3/4/5` sharing, floor `1–5`, min/max rent, room number search, `Available Only`, and sort by rent or floor.
- **Room Details (`RoomDetailPage.jsx`):** Displays photos, amenities, bed-level status chips, and the Booking Request form.
- **My Booking Requests (`CustomerBookingsPage.jsx`):** Tracks `PENDING`, `APPROVED`, `REJECTED` (with reason), and `CANCELLED` requests; allows cancelling `PENDING` requests.
- **Stay & Rent History (`CustomerHistoryPage.jsx`):** Displays personal allocations, rent records, and payment receipts.
- **My Profile (`CustomerProfilePage.jsx`):** Updates name, phone, address, and emergency contact via `PUT /api/customers/me`.

## 3. Customer Privacy Guarantees
Customers can **never** access `/api/customers`, `/api/allocations` (other residents), `/api/expenses`, `/api/maintenance`, or `/api/dashboard/admin`—all protected by `authorize('ADMIN')`.
