const { connectDB, disconnectDB } = require('../config/db');
const { validateRuntimeEnv } = require('../config/environment');
const seedFloors = require('./seedFloors');
const seedRooms = require('./seedRooms');
const seedBeds = require('./seedBeds');
const seedAdmin = require('./seedAdmin');
const seedDemoCustomers = require('./seedDemoCustomers');
const seedDemoAllocations = require('./seedDemoAllocations');
const seedDemoBookings = require('./seedDemoBookings');
const seedDemoRentRecords = require('./seedDemoRentRecords');

const runSeed = async ({ includeDemo = false, adminOverrides = {} } = {}) => {
  const floorResult = await seedFloors();
  const roomResult = await seedRooms(floorResult.floors);
  const bedResult = await seedBeds(roomResult.rooms);
  const adminResult = await seedAdmin(adminOverrides);

  const summary = {
    floors: { created: floorResult.createdCount, total: floorResult.totalCount },
    rooms: { created: roomResult.createdCount, total: roomResult.totalCount },
    beds: { created: bedResult.createdCount, total: bedResult.totalCount },
    admin: { created: adminResult.created, email: adminResult.admin.email },
    demo: null,
  };

  if (includeDemo) {
    const customerResult = await seedDemoCustomers();
    const allocationResult = await seedDemoAllocations(customerResult.students);
    const bookingResult = await seedDemoBookings(customerResult.customers, adminResult.admin);
    const rentResult = await seedDemoRentRecords(allocationResult.allocations, adminResult.admin);

    summary.demo = {
      customersCreated: customerResult.createdCustomers,
      studentsCreated: customerResult.createdStudents,
      allocationsCreated: allocationResult.createdCount,
      bookingsCreated: bookingResult.createdCount,
      rentRecordsCreated: rentResult.createdRents,
      paymentsCreated: rentResult.createdPayments,
      expensesCreated: rentResult.createdExpenses,
      maintenanceCreated: rentResult.createdMaintenance,
    };
  }

  return summary;
};

if (require.main === module) {
  const includeDemo = process.argv.includes('--demo');
  (async () => {
    try {
      validateRuntimeEnv();
      await connectDB();
      const summary = await runSeed({ includeDemo });
      console.log('Nixon PG database seeding completed successfully:');
      console.log(JSON.stringify(summary, null, 2));
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Seeding failed:', error.message);
      await disconnectDB().catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = { runSeed };
