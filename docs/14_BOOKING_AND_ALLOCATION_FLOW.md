# 14 – Booking and Allocation Flow

## 1. Purpose
Explains the end-to-end lifecycle from a customer submitting a booking request to Admin approval, atomic bed allocation, concurrency protection, and bed vacating.

## 2. Lifecycle Steps
1. **Customer Request (`POST /api/bookings`):**
   - Validates room is `isActive`, not under maintenance, and `availableBeds > 0`.
   - Validates optional `preferredBedId` belongs to that room and is `AVAILABLE`.
   - Prevents duplicate `PENDING` request by the same customer for the same room.
   - Creates `BookingRequest` with `status: 'PENDING'`. Does **not** lock any bed.
2. **Admin Review (`PATCH /api/bookings/:id/approve` or `reject`):**
   - Only `ADMIN` can approve or reject.
   - On approval, ensures a linked `Student` profile exists for the customer, selects the bed, and calls `allocationService.allocateBed()`.
   - On rejection, records `reviewedBy`, `reviewedAt`, and `rejectionReason`.
3. **Concurrency Protection (`backend/services/allocationService.js`):**
   - Atomically executes `Bed.findOneAndUpdate({ _id: bedId, roomId, status: 'AVAILABLE' }, { $set: { status: 'OCCUPIED' } }, { new: true })`.
   - Enforces partial unique index `{ bedId: 1 }` where `status: 'ACTIVE'` on `Allocation`.
   - Uses MongoDB transactions when replica set is detected, or compensating rollback on standalone MongoDB.
4. **Vacating (`PATCH /api/allocations/:id/vacate`):**
   - Transitions `Allocation.status` from `ACTIVE` to `VACATED`, records `endDate`, and sets `Bed.status` back to `AVAILABLE` (or `MAINTENANCE` if room is under maintenance), preserving full stay history.

## 3. Viva Questions
- **Q: How does the system prevent two admins from allocating the same bed at the exact same millisecond?**
  - **A:** `Bed.findOneAndUpdate` matches `{ _id: bedId, status: 'AVAILABLE' }` atomically in MongoDB—only the first request matches and flips status to `OCCUPIED`. As a second layer, `Allocation` has a partial unique index on `{ bedId: 1 }` for `status: 'ACTIVE'`.
