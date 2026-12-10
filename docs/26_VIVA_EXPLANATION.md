# 26 – Viva Explanation & Q&A Guide

## 1. 60-Second Project Pitch
> "Nixon PG is a full-stack Room Booking and Management System built exclusively for one Paying Guest property—Nixon PG—with 5 floors, 25 rooms, and 80 beds. We built it using React, Node.js, Express, and MongoDB with Mongoose. It enforces two strict roles—Admin (PG Owner) and Customer—using bcryptjs password hashing and JWTs in HttpOnly cookies. All room availability is computed in real time from confirmed bed allocations via a single service, preventing double bed allocations and duplicate monthly rent records."

## 2. Core Viva Questions & Model Answers

1. **Q: Why did you choose MongoDB and Mongoose instead of SQL?**
   - **A:** MongoDB stores JSON-like documents that map naturally to Express REST APIs and React state, while Mongoose adds strict schema validation, ObjectId references (`Floor -> Room -> Bed`), and partial/compound indexes.

2. **Q: How is room availability calculated? Do pending booking requests reduce available beds?**
   - **A:** `availabilityService.js` computes `availableBeds = totalBeds - occupiedBeds - reservedBeds - maintenanceBeds` from actual `Bed` and `ACTIVE` `Allocation` records. `PENDING` booking requests do **not** reduce available bed counts until the Admin approves and allocates a bed.

3. **Q: How do you prevent two customers from being assigned the same bed?**
   - **A:** Two layers: (1) `Bed.findOneAndUpdate({ _id: bedId, roomId, status: 'AVAILABLE' }, { status: 'OCCUPIED' })` updates atomically in MongoDB, and (2) `Allocation` has a partial unique index on `{ bedId: 1 }` where `status: 'ACTIVE'`.

4. **Q: How do you prevent duplicate monthly rent bills?**
   - **A:** `RentRecord` defines a unique compound index `{ allocationId: 1, month: 1, year: 1 }`, and `rentService.generateMonthlyRentRecords()` checks existing records before insertion.

5. **Q: How is customer data privacy protected?**
   - **A:** Public and customer room endpoints return only room/bed inventory. Student personal details, phone numbers, identity documents, expenses, and owner reports are strictly gated behind `protect` + `authorize('ADMIN')` middleware, and ID documents are never served statically.

6. **Q: How did you test the application without risking production data?**
   - **A:** Using Node's native `node:test` runner with `supertest` and `mongodb-memory-server`, running 20 automated integration and security tests in an isolated in-memory MongoDB instance.
