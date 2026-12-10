# 17 – Dashboard and Analytics

## 1. Purpose
Documents all KPI calculations, MongoDB aggregation pipelines, and Recharts visualizations in `backend/services/dashboardService.js`.

## 2. Admin Dashboard Formulas
- **Occupancy Percentage:** `(occupiedBeds / totalBeds) * 100` (rounded to 1 decimal place).
- **Expected Monthly Rent:** Sum of `amountDue` across `RentRecord` documents for the current `(month, year)`.
- **Collected Rent:** Sum of `amountPaid` across `RentRecord` documents.
- **Pending Rent:** Sum of `balance` across `RentRecord` documents.
- **Monthly Expenses:** Sum of `amount` for `Expense` records in the current month with `isVoided: false`.

## 3. Charts Rendered in `AdminDashboard.jsx`
1. **Monthly Revenue vs Expenses** (Recharts `BarChart` from `Payment` & `Expense` aggregations).
2. **Occupancy by Floor** (Stacked `BarChart` showing `occupiedBeds` vs `availableBeds` for Floors 1–5).
3. **AC vs Non-AC Occupancy** (`BarChart` comparing AC and Non-AC capacity and occupancy).
4. **Sharing Type Distribution** (`PieChart` across 2, 3, 4, and 5 sharing rooms).
5. **Payment Status Breakdown** (`PieChart` across `PAID`, `PARTIAL`, `PENDING`, `OVERDUE`).

## 4. Customer Dashboard Summary
Queries `getBuildingAvailabilitySummary()` plus the logged-in customer's own `BookingRequest`s and active `Allocation`.
