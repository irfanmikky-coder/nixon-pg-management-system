# 22 – Setup and Installation Guide (Windows 11 & Cross-Platform)

## 1. Prerequisites
- **Node.js:** `v20+` (`node -v`)
- **npm:** `v10+` (`npm -v`)
- **MongoDB:** Local MongoDB Community Server + MongoDB Compass, OR a free MongoDB Atlas cluster.
- **Git & VS Code**

## 2. Step-by-Step Setup (Windows 11 PowerShell)
```powershell
# 1. Install backend and frontend dependencies
npm install --prefix backend
npm install --prefix frontend

# 2. Copy environment templates
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

## 3. Configure `backend/.env`
Set your MongoDB connection string, strong `JWT_SECRET`, and initial Admin seed credentials (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).

## 4. Seed Database & Start Servers
```powershell
# Seed 5 floors, 25 rooms, 80 beds, and Admin
npm run seed --prefix backend

# Optional: also add clearly fictional demo customers/allocations/rent
npm run seed:demo --prefix backend

# Terminal 1: Start Backend API (http://localhost:5000)
npm run dev --prefix backend

# Terminal 2: Start Frontend Vite Dev Server (http://localhost:5173)
npm run dev --prefix frontend
```

## 5. Verify Health & Tests
- Visit `http://localhost:5000/api/health` in your browser or Postman.
- Run automated tests: `npm test --prefix backend`
- Build frontend bundle: `npm run build --prefix frontend`
