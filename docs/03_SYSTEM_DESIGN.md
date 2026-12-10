# 03 – System Design

## 1. Purpose
Documents module decomposition, UML-style workflows, and state transitions for bookings, beds, allocations, and rent records.

## 2. Module Design
- **Identity & Access:** `User`, `authMiddleware`, `roleMiddleware`, `authController`.
- **Property Inventory:** `Floor`, `Room`, `Bed`, `availabilityService`.
- **Resident & Booking:** `Student`, `BookingRequest`, `Allocation`, `allocationService`.
- **Finance & Operations:** `RentRecord`, `Payment`, `Expense`, `Maintenance`, `rentService`, `dashboardService`.

## 3. Booking & Allocation Workflow Diagram
```mermaid
sequenceDiagram
    actor Customer
    participant UI as React Portal
    participant API as Express API
    participant DB as MongoDB
    actor Admin

    Customer->>UI: Browse /rooms & select Room 103
    Customer->>UI: Submit Booking Request (move-in date)
    UI->>API: POST /api/bookings
    API->>DB: Save BookingRequest (status: PENDING)
    Note over DB: Bed remains AVAILABLE (PENDING does not lock bed)
    Admin->>UI: Open /admin/bookings
    Admin->>UI: Approve & select Bed 103-A
    UI->>API: PATCH /api/bookings/:id/approve
    API->>DB: Atomically update Bed (AVAILABLE -> OCCUPIED)
    API->>DB: Create ACTIVE Allocation + mark Booking APPROVED
    API-->>UI: 200 OK (Updated availability reflected everywhere)
```

## 4. Bed & Rent State Transitions
```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: Room Seeded / Created
    AVAILABLE --> OCCUPIED: Admin Allocates Bed
    OCCUPIED --> AVAILABLE: Admin Vacates Allocation
    AVAILABLE --> MAINTENANCE: Admin Marks Maintenance
    MAINTENANCE --> AVAILABLE: Repair Completed
```

## 5. Key Design Decisions
- **Single Availability Source:** Both public room cards and admin dashboards read from `availabilityService.js` so numbers never diverge.
- **Soft Deactivation over Hard Delete:** Rooms with history or students with past allocations are deactivated (`isActive: false`) instead of deleting financial history.
