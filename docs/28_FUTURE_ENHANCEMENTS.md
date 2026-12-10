# 28 – Future Enhancements

## 1. Purpose
Clearly distinguishes **features already implemented and verified** from **planned future enhancements** that can extend Nixon PG in later semesters or production releases.

## 2. Already Implemented in Current Release
- Single-building Nixon PG inventory (5 floors, 25 rooms, 80 beds) with idempotent seeding.
- Shared authentication (`ADMIN`, `CUSTOMER`) using `bcryptjs`, JWT `HttpOnly` cookies, and RBAC middleware.
- Real-time bed-level availability engine (`availabilityService.js`), atomic bed allocation, and vacating.
- Monthly rent generation, partial payments, overpayment prevention, manual receipts, expenses, maintenance, and Recharts analytics.
- 20 automated backend integration tests (`node --test`) and production Vite build.

## 3. Planned Future Enhancements (Not Yet Implemented)
1. **Online Payment Gateway Integration:** Optional Razorpay/Stripe checkout with webhook signature verification (replacing manual-only payment recording).
2. **Automated Email / SMS Notifications:** Automated alerts via Nodemailer or SMS gateways on booking approval, rent due reminders, and receipt delivery.
3. **Temporary Bed Reservation Hold Expiry:** Timed reservation locks (e.g., 24-hour TTL) for `RESERVED` beds before automatic release.
4. **Resident Meal & Mess Attendance Module:** Daily meal opt-in/opt-out tracking integrated with monthly billing.
5. **PDF Receipt & Invoice Generation:** Server-side downloadable PDF receipts in addition to browser print receipts.
