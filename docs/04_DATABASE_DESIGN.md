# 04 – Database Design (MongoDB & Mongoose)

## 1. Purpose
Details all 11 MongoDB collections, Mongoose schemas, ObjectId references, index strategies, and entity relationships.

## 2. Entity-Relationship Diagram
```mermaid
erDiagram
    FLOOR ||--o{ ROOM : contains
    ROOM ||--o{ BED : has
    USER ||--o| STUDENT : links_to
    USER ||--o{ BOOKING_REQUEST : submits
    ROOM ||--o{ BOOKING_REQUEST : requested_for
    STUDENT ||--o{ ALLOCATION : assigned
    ROOM ||--o{ ALLOCATION : houses
    BED ||--o{ ALLOCATION : occupied_by
    ALLOCATION ||--o{ RENT_RECORD : bills
    RENT_RECORD ||--o{ PAYMENT : receives
    USER ||--o{ EXPENSE : records
    ROOM ||--o{ MAINTENANCE : linked_to
```

## 3. Collections & Critical Indexes
1. **users (`User.js`):** `{ email: 1 }` (unique) prevents duplicate accounts; `{ role: 1, isActive: 1 }` speeds role lookups.
2. **floors (`Floor.js`):** `{ floorNumber: 1 }` (unique) enforces 1..5 floor uniqueness.
3. **rooms (`Room.js`):** `{ roomNumber: 1 }` (unique); `{ floorId: 1, isActive: 1 }`; `{ sharingType: 1, airConditioning: 1, rentPerBed: 1 }` accelerates customer filtering.
4. **beds (`Bed.js`):** `{ roomId: 1, bedNumber: 1 }` (unique); `{ roomId: 1, bedLabel: 1 }` (unique); `{ roomId: 1, status: 1 }` speeds availability counting.
5. **students (`Student.js`):** `{ userId: 1 }`, `{ email: 1 }`, `{ phone: 1 }`, `{ isActive: 1 }`.
6. **bookingrequests (`BookingRequest.js`):** `{ customerId: 1, status: 1, createdAt: -1 }`, `{ roomId: 1, status: 1 }`, `{ status: 1, createdAt: -1 }`.
7. **allocations (`Allocation.js`):**
   - **Partial Unique Index:** `{ bedId: 1 }` with `{ unique: true, partialFilterExpression: { status: 'ACTIVE' } }`. **Reason:** Guarantees at the database engine level that a bed can have at most ONE active resident while keeping unlimited `VACATED` history rows!
8. **rentrecords (`RentRecord.js`):**
   - **Compound Unique Index:** `{ allocationId: 1, month: 1, year: 1 }`. **Reason:** Prevents duplicate monthly rent bills for the same allocation.
9. **payments (`Payment.js`):** `{ rentRecordId: 1, paymentDate: -1 }`, `{ studentId: 1, paymentDate: -1 }`, `{ receiptNumber: 1 }` (unique sparse).
10. **expenses (`Expense.js`):** `{ expenseDate: -1, category: 1 }`, `{ isVoided: 1 }`.
11. **maintenances (`Maintenance.js`):** `{ status: 1, priority: 1, reportedDate: -1 }`, `{ roomId: 1, status: 1 }`.

## 4. Transactions vs Standalone MongoDB
- `backend/config/db.js` exports `supportsTransactions()` (runs `{ hello: 1 }` to detect replica set / `mongos`).
- When a replica set is present, `allocationService.allocateBed()` wraps updates in a Mongoose session transaction.
- When running on a standalone local MongoDB instance (which does not support multi-document transactions), `allocateBed()` uses atomic `Bed.findOneAndUpdate({ _id, roomId, status: 'AVAILABLE' }, ...)` plus compensating rollback if creating the `Allocation` fails.

## 5. Viva Questions
- **Q: Why use a partial unique index on `Allocation` instead of a normal unique index on `bedId`?**
  - **A:** A normal unique index on `bedId` would prevent future residents from ever occupying a bed after the previous resident vacates (`status: 'VACATED'`). The partial filter `{ status: 'ACTIVE' }` allows historical vacated records while strictly blocking two simultaneous active allocations.
