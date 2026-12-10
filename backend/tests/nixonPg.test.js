const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { setupTestDatabase, teardownTestDatabase } = require('./testSetup');
const app = require('../app');
const { runSeed } = require('../seeders/seed');
const Floor = require('../models/Floor');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const User = require('../models/User');
const Student = require('../models/Student');
const Allocation = require('../models/Allocation');

describe('NIXON PG - End-to-End Integration & Security Test Suite', () => {
  let adminToken = '';
  let customer1Token = '';
  let customer2Token = '';
  let room101 = null;
  let room103 = null;
  let bookingId = '';
  let allocationId = '';
  let rentRecordId = '';

  before(async () => {
    await setupTestDatabase();
  });

  after(async () => {
    await teardownTestDatabase();
  });

  describe('1. Database Seeding & Building Structure', () => {
    it('seeds exactly 5 floors, 25 rooms, 80 beds, and 1 admin idempotently', async () => {
      const firstRun = await runSeed({ includeDemo: false });
      assert.equal(firstRun.floors.total, 5);
      assert.equal(firstRun.rooms.total, 25);
      assert.equal(firstRun.beds.total, 80);
      assert.equal(firstRun.admin.created, true);

      // Run a second time to verify idempotency
      const secondRun = await runSeed({ includeDemo: false });
      assert.equal(secondRun.floors.created, 0);
      assert.equal(secondRun.rooms.created, 0);
      assert.equal(secondRun.beds.created, 0);
      assert.equal(secondRun.admin.created, false);

      assert.equal(await Floor.countDocuments(), 5);
      assert.equal(await Room.countDocuments(), 25);
      assert.equal(await Bed.countDocuments(), 80);

      room101 = await Room.findOne({ roomNumber: '101' });
      room103 = await Room.findOne({ roomNumber: '103' });
      assert.equal(room101.capacity, 2);
      assert.equal(room103.capacity, 3);
    });

    it('reports healthy database status on GET /api/health', async () => {
      const res = await request(app).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.connected, true);
      assert.equal(res.body.data.server, 'UP');
    });
  });

  describe('2. Authentication & Role Security', () => {
    it('registers a customer and ignores any attempted ADMIN role elevation', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Aarav Test',
        email: 'aarav.test@example.com',
        phone: '9876500001',
        password: 'CustomerPass@123',
        role: 'ADMIN',
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.data.user.role, 'CUSTOMER');
      assert.equal(res.body.data.user.passwordHash, undefined);
      customer1Token = res.body.data.token;
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate User',
        email: 'aarav.test@example.com',
        phone: '9876500002',
        password: 'CustomerPass@123',
      });
      assert.equal(res.status, 409);
    });

    it('registers a second customer for ownership isolation tests', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Priya Test',
        email: 'priya.test@example.com',
        phone: '9876500003',
        password: 'CustomerPass@123',
      });
      assert.equal(res.status, 201);
      customer2Token = res.body.data.token;
    });

    it('rejects invalid password with 401 and allows valid Admin login', async () => {
      const badRes = await request(app).post('/api/auth/login').send({
        email: process.env.ADMIN_EMAIL,
        password: 'WrongPassword!',
      });
      assert.equal(badRes.status, 401);

      const goodRes = await request(app).post('/api/auth/login').send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      });
      assert.equal(goodRes.status, 200);
      assert.equal(goodRes.body.data.user.role, 'ADMIN');
      adminToken = goodRes.body.data.token;
    });

    it('rejects inactive user login and invalid JWTs with 401', async () => {
      const inactiveUser = await User.findOne({ email: 'priya.test@example.com' });
      inactiveUser.isActive = false;
      await inactiveUser.save();

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'priya.test@example.com',
        password: 'CustomerPass@123',
      });
      assert.equal(loginRes.status, 401);

      // Re-activate for later tests
      inactiveUser.isActive = true;
      await inactiveUser.save();

      const badJwtRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      assert.equal(badJwtRes.status, 401);

      const noAuthRes = await request(app).get('/api/auth/me');
      assert.equal(noAuthRes.status, 401);
    });
  });

  describe('3. Rooms, Filtering & Privacy Protection', () => {
    it('supports customer room discovery & filtering without exposing private resident data', async () => {
      const res = await request(app).get('/api/rooms/availability?airConditioning=AC&sharingType=3');
      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, 5); // One 3-sharing AC room per floor across 5 floors
      for (const room of res.body.data) {
        assert.equal(room.airConditioning, 'AC');
        assert.equal(room.sharingType, 3);
        assert.equal(room.availableBeds, 3);
        assert.equal(room.studentId, undefined);
      }
    });

    it('prevents creating room with mismatched capacity vs sharingType', async () => {
      const floor = await Floor.findOne({ floorNumber: 1 });
      const res = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          roomNumber: '199',
          floorId: floor._id,
          sharingType: 2,
          capacity: 4,
          airConditioning: 'AC',
          rentPerBed: 9000,
        });
      assert.equal(res.status, 422);
    });
  });

  describe('4. Booking Approval, Bed Allocation & Concurrency Safety', () => {
    it('allows customer to submit a PENDING booking request without reducing available beds', async () => {
      const bedsIn101 = await Bed.find({ roomId: room101._id }).sort({ bedNumber: 1 });

      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          roomId: room101._id,
          preferredBedId: bedsIn101[0]._id,
          requestedMoveInDate: '2026-12-20',
          message: 'Looking for room 101 bed A',
        });

      assert.equal(res.status, 201);
      assert.equal(res.body.data.status, 'PENDING');
      bookingId = res.body.data._id;

      // Verify PENDING request does NOT reduce available bed count
      const roomCheck = await request(app).get(`/api/rooms/${room101._id}`);
      assert.equal(roomCheck.body.data.availableBeds, 2);
      assert.equal(roomCheck.body.data.availabilityStatus, 'AVAILABLE');
    });

    it('prevents a customer from approving their own booking request (403)', async () => {
      const res = await request(app)
        .patch(`/api/bookings/${bookingId}/approve`)
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({});
      assert.equal(res.status, 403);
    });

    it('prevents customer2 from viewing customer1 booking request (403)', async () => {
      const res = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${customer2Token}`);
      assert.equal(res.status, 403);
    });

    it('allows Admin to approve booking and atomically allocate the bed', async () => {
      const res = await request(app)
        .patch(`/api/bookings/${bookingId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ securityDeposit: 12000 });

      assert.equal(res.status, 200);
      assert.equal(res.body.data.booking.status, 'APPROVED');
      assert.equal(res.body.data.allocation.status, 'ACTIVE');
      allocationId = res.body.data.allocation._id;

      const roomCheck = await request(app).get(`/api/rooms/${room101._id}`);
      assert.equal(roomCheck.body.data.occupiedBeds, 1);
      assert.equal(roomCheck.body.data.availableBeds, 1);
    });

    it('prevents double allocation of the same occupied bed and prevents invalid room/bed mismatch', async () => {
      const student2 = await Student.create({
        fullName: 'Test Student Two',
        email: 'stud2.test@example.com',
        phone: '9876500099',
      });

      const alloc = await Allocation.findById(allocationId);
      // Try allocating already occupied bed in 101
      const doubleAllocRes = await request(app)
        .post('/api/allocations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: student2._id,
          roomId: room101._id,
          bedId: alloc.bedId,
        });
      assert.equal(doubleAllocRes.status, 409);

      // Try allocating bed from room103 while specifying room101
      const bedIn103 = await Bed.findOne({ roomId: room103._id });
      const mismatchRes = await request(app)
        .post('/api/allocations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: student2._id,
          roomId: room101._id,
          bedId: bedIn103._id,
        });
      assert.equal(mismatchRes.status, 400);

      // Prevent deleting an occupied room
      const deleteRoomRes = await request(app)
        .delete(`/api/rooms/${room101._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(deleteRoomRes.status, 409);

      // Allocate remaining bed in room101 so room101 becomes FULL, then verify booking rejection
      const secondBed101 = await Bed.findOne({ roomId: room101._id, status: 'AVAILABLE' });
      const fillRes = await request(app)
        .post('/api/allocations')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentId: student2._id,
          roomId: room101._id,
          bedId: secondBed101._id,
        });
      assert.equal(fillRes.status, 201);

      const fullRoomBooking = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${customer2Token}`)
        .send({
          roomId: room101._id,
          requestedMoveInDate: '2026-12-25',
        });
      assert.equal(fullRoomBooking.status, 400);
    });
  });

  describe('5. Rent Generation, Partial Payments & Overpayment Prevention', () => {
    it('generates monthly rent without duplicating on repeat runs', async () => {
      const firstGen = await request(app)
        .post('/api/rent-records/generate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ month: 12, year: 2026, dueDay: 15 });

      assert.equal(firstGen.status, 201);
      assert.equal(firstGen.body.data.createdCount, 2);
      rentRecordId = firstGen.body.data.records[0]._id;

      const secondGen = await request(app)
        .post('/api/rent-records/generate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ month: 12, year: 2026, dueDay: 15 });

      assert.equal(secondGen.status, 201);
      assert.equal(secondGen.body.data.createdCount, 0);
      assert.equal(secondGen.body.data.skippedCount, 2);
    });

    it('records partial payment, rejects overpayment, and completes payment to PAID', async () => {
      // Room 101 rentPerBed is 9500
      const partialRes = await request(app)
        .post('/api/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          rentRecordId,
          amount: 4000,
          paymentMethod: 'UPI',
          transactionReference: 'MANUAL-REF-001',
        });

      assert.equal(partialRes.status, 201);
      assert.equal(partialRes.body.data.rentRecord.status, 'PARTIAL');
      assert.equal(partialRes.body.data.rentRecord.balance, 5500);
      assert.equal(partialRes.body.data.payment.isManuallyRecorded, true);

      // Attempt overpayment of 6000 when balance is 5500
      const overpayRes = await request(app)
        .post('/api/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          rentRecordId,
          amount: 6000,
          paymentMethod: 'CASH',
        });
      assert.equal(overpayRes.status, 400);

      // Pay remaining 5500
      const finalPayRes = await request(app)
        .post('/api/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          rentRecordId,
          amount: 5500,
          paymentMethod: 'CASH',
        });
      assert.equal(finalPayRes.status, 201);
      assert.equal(finalPayRes.body.data.rentRecord.status, 'PAID');
      assert.equal(finalPayRes.body.data.rentRecord.balance, 0);
    });
  });

  describe('6. Role-Based Access Control (Customer vs Admin) & Vacating', () => {
    it('blocks customers from accessing any Admin-only endpoints (403)', async () => {
      const adminEndpoints = [
        ['get', '/api/dashboard/admin'],
        ['get', '/api/customers'],
        ['get', '/api/allocations'],
        ['get', '/api/rent-records'],
        ['get', '/api/payments'],
        ['get', '/api/expenses'],
        ['get', '/api/maintenance'],
      ];

      for (const [method, url] of adminEndpoints) {
        const res = await request(app)[method](url).set('Authorization', `Bearer ${customer1Token}`);
        assert.equal(res.status, 403, `Expected 403 on ${method.toUpperCase()} ${url}`);
      }
    });

    it('allows Admin to vacate an allocation and restores bed to AVAILABLE', async () => {
      const vacateRes = await request(app)
        .patch(`/api/allocations/${allocationId}/vacate`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      assert.equal(vacateRes.status, 200);
      assert.equal(vacateRes.body.data.status, 'VACATED');
      assert.equal(vacateRes.body.data.bedId.status, 'AVAILABLE');

      const roomCheck = await request(app).get(`/api/rooms/${room101._id}`);
      assert.equal(roomCheck.body.data.availableBeds, 1);
      assert.equal(roomCheck.body.data.availabilityStatus, 'AVAILABLE');
    });
  });

  describe('7. Expenses, Maintenance, Dashboards & Demo Seeding', () => {
    it('supports Admin Expense and Maintenance CRUD and blocks customer access', async () => {
      const expRes = await request(app)
        .post('/api/expenses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'ELECTRICITY',
          description: 'Test Building Power Bill',
          amount: 5000,
          paymentMethod: 'BANK_TRANSFER',
        });
      assert.equal(expRes.status, 201);

      const maintRes = await request(app)
        .post('/api/maintenance')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          roomId: room103._id,
          title: 'Fix Fan Regulator',
          priority: 'HIGH',
          expenseAmount: 450,
        });
      assert.equal(maintRes.status, 201);

      const adminDash = await request(app)
        .get('/api/dashboard/admin')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(adminDash.status, 200);
      assert.equal(adminDash.body.data.cards.totalFloors, 5);
      assert.equal(adminDash.body.data.cards.totalRooms, 25);
      assert.equal(adminDash.body.data.cards.totalBeds, 80);

      const custDash = await request(app)
        .get('/api/dashboard/customer')
        .set('Authorization', `Bearer ${customer1Token}`);
      assert.equal(custDash.status, 200);
      assert.equal(custDash.body.data.pgInfo.name, 'Nixon PG');
    });

    it('runs demo seeding idempotently without breaking building counts', async () => {
      const demoRun = await runSeed({ includeDemo: true });
      assert.equal(demoRun.floors.total, 5);
      assert.equal(demoRun.rooms.total, 25);
      assert.equal(demoRun.beds.total, 80);
      assert.ok(demoRun.demo.customersCreated >= 1);
    });
  });
});
