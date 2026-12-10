# 27 – User Manual

## 1. Customer Guide
1. **Browse Rooms:** Visit the Home page or `/rooms`. Use filters for **AC/Non-AC**, **Sharing (2/3/4/5)**, **Floor (1–5)**, **Rent Range**, and **Available Only**.
2. **Create Account & Login:** Click **Register**, enter your name, email, phone, and password, and sign in.
3. **Request a Bed:** Open any available room (`/rooms/:id`), optionally choose a specific available bed label, select your move-in date, and click **Submit Booking Request**.
4. **Track or Cancel:** Open **My Requests** (`/customer/bookings`) to monitor `PENDING`, `APPROVED`, or `REJECTED` status, or cancel a `PENDING` request.
5. **View Stay & Rent History:** Open **Stay & Rent History** (`/customer/history`) to check your allocated bed, monthly rent bills, and payment receipts.

## 2. Admin (Owner) Guide
1. **Login:** Use the shared `/login` page with your seeded Admin email and password to enter `/admin/dashboard`.
2. **Manage Building:** Use **Floors**, **Rooms**, and **Beds** to adjust AC/Non-AC configuration, update monthly rent per bed, upload room photos, or flag maintenance.
3. **Approve Bookings:** Open **Booking Requests**, click **Approve**, pick an available bed, enter security deposit, and confirm to atomically allocate the bed.
4. **Direct Allocation & Vacate:** Use **Bed Allocations** to assign beds directly to registered residents or vacate a bed when a resident leaves.
5. **Monthly Billing & Payments:** On **Rent Records**, click **Generate Monthly Rent** for the current month/year. On **Payments**, click **Record Payment** to record full or partial `CASH`/`UPI`/`BANK_TRANSFER` payments and print receipts.
6. **Expenses, Maintenance & Reports:** Log operating costs under **Expenses**, track room repairs under **Maintenance**, and export/print occupancy reports under **Reports**.
