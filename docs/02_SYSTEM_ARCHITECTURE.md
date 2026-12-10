# 02 – System Architecture

## 1. Purpose
Explains the three-tier client-server architecture separating `frontend/` (React SPA), `backend/` (Express REST API), and MongoDB (Mongoose ODM).

## 2. Architecture Diagram
```mermaid
flowchart LR
    U[Browser: Customer / Admin] -->|HTTP + HttpOnly Cookie| FE[frontend/ React + Vite]
    FE -->|/api/* JSON & Multipart| API[backend/ Express.js REST API]
    API -->|Middleware: Helmet, CORS, Auth, RBAC, Validate| CTRL[Controllers]
    CTRL --> SVC[Services: Availability, Allocation, Rent, Dashboard]
    SVC --> ODM[Mongoose Models & Indexes]
    ODM --> DB[(MongoDB Database)]
    API -->|Multer Safe Disk Storage| FS[backend/uploads/]
```

## 3. Layer Responsibilities
1. **Presentation Layer (`frontend/`):** React components, React Router, `AuthContext`, `ToastContext`, Axios (`withCredentials: true`), and Recharts visualizations.
2. **Routing & Middleware Layer (`backend/routes/`, `backend/middleware/`):** Rate limiting, Helmet headers, CORS, body sanitization, JWT verification (`protect`), role checks (`authorize`), and `express-validator` validation.
3. **Controller Layer (`backend/controllers/`):** Extracts validated inputs, calls domain services, and sends standardized `{ success, message, data, pagination }` responses.
4. **Service Layer (`backend/services/`):** Holds reusable business logic (`availabilityService.js`, `allocationService.js`, `rentService.js`, `dashboardService.js`) so controllers stay slim and logic is never duplicated.
5. **Data Layer (`backend/models/`):** 11 Mongoose schemas enforcing field constraints, references, and unique/compound indexes.

## 4. Request-Response Lifecycle
1. User clicks an action in React (e.g., "Approve Booking").
2. Axios sends `PATCH /api/bookings/:id/approve` with the `nixon_token` HttpOnly cookie.
3. Express runs `helmet` -> `cors` -> `cookieParser` -> `mongoSanitizeMiddleware` -> `apiRateLimiter`.
4. Route middleware runs `protect` (verifies JWT and loads `req.user`) -> `authorize('ADMIN')` -> `validateObjectIdParam` -> `validateRequest`.
5. `bookingController.approveBooking` delegates to `allocationService.allocateBed`.
6. Response returns HTTP `200` with JSON payload, or passes an `ApiError` to `errorHandler`.

## 5. Relevant Code References
- App pipeline: [`backend/app.js`](../backend/app.js)
- Axios client: [`frontend/src/services/api.js`](../frontend/src/services/api.js)

## 6. Common Errors
- **CORS blocked:** Ensure `CLIENT_URL` in `backend/.env` matches the frontend origin (`http://localhost:5173`).
- **401 on refresh:** Verify `withCredentials: true` in Axios and Vite proxy `/api` forwarding cookies.
