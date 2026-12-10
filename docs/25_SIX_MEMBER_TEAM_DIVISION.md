# 25 – Six-Member Team Division

## 1. Purpose
Maps the Nixon PG codebase to six clean student ownership areas while preserving the strict **two-role (`ADMIN`, `CUSTOMER`)** application design.

## 2. Module Ownership & Deliverables
| Member | Focus Area | Backend Files | Frontend Files | Testing Ownership |
|---|---|---|---|---|
| **Member 1** | Auth, JWT, bcrypt & Security Middleware | `authController.js`, `authRoutes.js`, `authMiddleware.js`, `roleMiddleware.js`, `securityMiddleware.js`, `User.js` | `AuthContext.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `ProtectedRoute.jsx` | Auth & RBAC tests (Suite 2 & 6) |
| **Member 2** | Building Inventory (Floors, Rooms, Beds) & Seeding | `Floor.js`, `Room.js`, `Bed.js`, `floorController.js`, `roomController.js`, `bedController.js`, `seeders/` | `FloorManagementPage.jsx`, `RoomManagementPage.jsx`, `BedManagementPage.jsx` | Seeding & room validation tests (Suite 1 & 3) |
| **Member 3** | Customer Website, Discovery, Filters & Availability | `availabilityService.js`, `GET /api/rooms/availability`, `GET /api/dashboard/public` | `HomePage.jsx`, `AboutPage.jsx`, `FacilitiesPage.jsx`, `RoomsPreviewPage.jsx`, `RoomDetailPage.jsx`, `RoomCard.jsx` | Availability & filtering checks |
| **Member 4** | Bookings, Students & Atomic Bed Allocation | `Student.js`, `BookingRequest.js`, `Allocation.js`, `allocationService.js`, `bookingController.js`, `allocationController.js`, `customerController.js` | `CustomerBookingsPage.jsx`, `CustomerProfilePage.jsx`, `StudentManagementPage.jsx`, `BookingRequestsPage.jsx`, `AllocationManagementPage.jsx` | Concurrency & booking workflow tests (Suite 4) |
| **Member 5** | Rent, Payments, Expenses & Maintenance | `RentRecord.js`, `Payment.js`, `Expense.js`, `Maintenance.js`, `rentService.js`, `rentController.js`, `paymentController.js`, `expenseController.js`, `maintenanceController.js` | `CustomerHistoryPage.jsx`, `RentManagementPage.jsx`, `PaymentManagementPage.jsx`, `ExpenseManagementPage.jsx`, `MaintenanceManagementPage.jsx` | Rent & overpayment tests (Suite 5) |
| **Member 6** | Dashboards, Analytics, Reports & Integration QA | `dashboardService.js`, `dashboardController.js`, `errorMiddleware.js`, `uploadMiddleware.js` | `AdminDashboard.jsx`, `CustomerDashboard.jsx`, `ReportsPage.jsx`, `SettingsPage.jsx`, `PortalLayout.jsx` | Full E2E test suite & Vite build verification (Suite 7) |

## 3. Shared API Contracts
All members adhere to `ApiResponse` (`{ success, message, data, pagination }`) and `ApiError` (`{ success: false, message, errors }`) so frontend components consume every endpoint uniformly.
