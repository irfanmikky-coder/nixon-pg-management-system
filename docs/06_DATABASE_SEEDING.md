# 06 – Database Seeding

## 1. Purpose
Documents how Nixon PG creates its initial **5 floors, 25 rooms, 80 beds**, initial **Admin** account, and optional **demo data** safely and idempotently.

## 2. Seeding Architecture (`backend/seeders/`)
- `seedConfig.js` — Fixed Nixon PG building rules (5 floors, 5 rooms/floor, `2 + 2 + 3 + 4 + 5 = 16` beds/floor).
- `seedFloors.js` — Creates Floors 1–5 if not already present.
- `seedRooms.js` — Creates Rooms `101–105` through `501–505` if missing (never overwrites Admin price/AC edits on re-run).
- `seedBeds.js` — Creates exact bed count per room (`101-A`, `101-B`, etc.) totaling **80 beds**.
- `seedAdmin.js` — Reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`, hashes with `bcryptjs` (cost 12), and creates Admin if none exists.
- `seedDemoCustomers.js`, `seedDemoAllocations.js`, `seedDemoBookings.js`, `seedDemoRentRecords.js` — Optional fictional demo records (`@example.com`).
- `seed.js` — Master orchestrator (`runSeed({ includeDemo })`).
- `reset.js` — Safe database wipe requiring both `CONFIRM_RESET=YES` and `--confirm` and blocked in `NODE_ENV=production`.

## 3. Seed Execution Order
1. `seedFloors()` -> 5 floors
2. `seedRooms(floors)` -> 25 rooms referencing `floorId`
3. `seedBeds(rooms)` -> 80 beds referencing `roomId`
4. `seedAdmin()` -> 1 Admin user
5. *(When `--demo` passed)* Demo Customers -> Demo Allocations -> Demo Bookings -> Demo Rent, Payments, Expenses & Maintenance.

## 4. Commands
```powershell
# Core building + Admin seed
npm run seed

# Core + fictional demo records
npm run seed:demo

# Reset non-production DB (requires explicit confirmation)
$env:CONFIRM_RESET="YES"; npm run seed:reset -- --confirm
```

## 5. Inspecting in MongoDB Compass
1. Open MongoDB Compass and connect to your `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017`).
2. Select database `nixon_pg`.
3. Verify collection counts: `floors` = `5`, `rooms` = `25`, `beds` = `80`, `users` >= `1`.

## 6. Removing Demo Data Safely
- Demo records use `@example.com` emails and `Demo` descriptions/titles, so you can either filter them out in Compass or run `seed:reset` in development followed by `npm run seed` (without `--demo`).

## 7. Troubleshooting
- **Error `ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables are required`:** Ensure `backend/.env` defines all three variables and `ADMIN_PASSWORD` is at least 8 characters.
- **Duplicate key error:** Make sure you did not manually insert conflicting `roomNumber` or `floorNumber` values before seeding.
