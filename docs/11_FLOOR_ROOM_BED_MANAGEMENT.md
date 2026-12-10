# 11 – Floor, Room & Bed Management

## 1. Building Hierarchy
Nixon PG is organized as **Floor -> Rooms -> Beds**:
- **5 Floors** (Floor 1 to Floor 5).
- **5 Rooms per Floor** = 25 rooms (`101–105` ... `501–505`).
- **16 Beds per Floor** (`2 + 2 + 3 + 4 + 5`) = **80 Beds** total.

## 2. Single Source of Truth for Availability (`availabilityService.js`)
Located at [`backend/services/availabilityService.js`](../backend/services/availabilityService.js):
- `totalBeds = room.capacity`
- `occupiedBeds` = beds with an `ACTIVE` `Allocation` (or `OCCUPIED` status)
- `reservedBeds` = beds with `status: 'RESERVED'`
- `maintenanceBeds` = beds with `status: 'MAINTENANCE'`
- `availableBeds = totalBeds - occupiedBeds - reservedBeds - maintenanceBeds`
- **Important Rule:** `PENDING` booking requests do **NOT** reduce `availableBeds`.

## 3. Room Availability Status Rules
- `INACTIVE` — `room.isActive === false` (`availableBeds = 0`)
- `MAINTENANCE` — `room.isUnderMaintenance === true` or all beds are `MAINTENANCE` (`availableBeds = 0`)
- `FULL` — `availableBeds === 0`
- `AVAILABLE` — `availableBeds > 0`

## 4. Capacity Protection
When Admin edits a room (`PUT /api/rooms/:id`), `roomController.updateRoom` checks active allocations and rejects capacity reductions below `activeAllocationsCount` with `409 Conflict`.
