# 15 – Rent and Payment Management

## 1. Purpose
Documents monthly rent billing, partial-month proration, manual payment recording, partial payments, overpayment prevention, and receipt generation (`backend/services/rentService.js`).

## 2. Monthly Rent Generation (`POST /api/rent-records/generate`)
- Queries only `Allocation` documents with `status: 'ACTIVE'`.
- Checks `{ allocationId, month, year }` before creating; protected additionally by unique compound index `{ allocationId: 1, month: 1, year: 1 }`.
- Skips allocations whose `startDate` is after the end of the target billing month.
- Optional `prorate: true` calculates `(monthlyRent / daysInMonth) * remainingDays` for residents joining mid-month.

## 3. Payment Calculation & Status Formula
```text
balance = max(0, amountDue - amountPaid)
- balance === 0             => PAID
- amountPaid > 0            => PARTIAL
- amountPaid === 0 & past   => OVERDUE
- amountPaid === 0 & future => PENDING
```

## 4. Manual Payment Rules (`POST /api/payments`)
- Supports `CASH`, `UPI`, `BANK_TRANSFER`, and `OTHER`.
- Sets `isManuallyRecorded: true` and `recordedBy: req.user._id` so Admin-entered UPI/bank entries are clearly identified as manually recorded rather than gateway-verified.
- Rejects payments exceeding `rentRecord.balance` with HTTP `400 Bad Request`.
- Generates a unique receipt number (`NPG-YYYYMM-XXXXXX`) viewable and printable in `/admin/payments` and `/customer/history`.
