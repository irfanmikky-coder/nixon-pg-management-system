# 16 – Expense and Maintenance Management

## 1. Purpose
Documents how the Nixon PG Admin tracks building operating expenses and room/common-area maintenance tasks.

## 2. Expense Module (`backend/controllers/expenseController.js`)
- Categories: `ELECTRICITY`, `WATER`, `INTERNET`, `FOOD`, `CLEANING`, `REPAIRS`, `OTHER`.
- Supports filtering by `category`, `startDate`, and `endDate` plus aggregated `totalAmount`.
- Supports optional receipt upload (`backend/uploads/receipts/`).
- **Audit-Safe Deletion:** `DELETE /api/expenses/:id` sets `isVoided: true` by default so historical financial audit trails are preserved while excluding voided entries from monthly totals.

## 3. Maintenance Module (`backend/controllers/maintenanceController.js`)
- Optional `roomId` (leave blank for common building areas such as corridors, terrace, or water tanks).
- Categories: `PLUMBING`, `ELECTRICAL`, `AC_REPAIR`, `CARPENTRY`, `CLEANING`, `INTERNET`, `OTHER`.
- Priorities: `LOW`, `MEDIUM`, `HIGH`, `URGENT`.
- Statuses: `OPEN` -> `IN_PROGRESS` -> `COMPLETED` (automatically timestamps `completedDate`).
- Tracks `expenseAmount` per repair ticket.
