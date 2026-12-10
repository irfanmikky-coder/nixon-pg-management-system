const { connectDB, disconnectDB } = require('../config/db');
const { env, validateRuntimeEnv } = require('../config/environment');
const models = require('../models');

const runReset = async () => {
  const hasConfirmFlag = process.argv.includes('--confirm');
  const hasConfirmEnv = process.env.CONFIRM_RESET === 'YES';

  if (env.isProduction) {
    throw new Error('Database reset is blocked in production environment (NODE_ENV=production).');
  }

  if (!hasConfirmFlag || !hasConfirmEnv) {
    throw new Error(
      'Reset aborted for safety. To wipe non-production data, run with both CONFIRM_RESET=YES and --confirm.'
    );
  }

  validateRuntimeEnv();
  await connectDB();

  await Promise.all([
    models.Payment.deleteMany({}),
    models.RentRecord.deleteMany({}),
    models.Allocation.deleteMany({}),
    models.BookingRequest.deleteMany({}),
    models.Student.deleteMany({}),
    models.Expense.deleteMany({}),
    models.Maintenance.deleteMany({}),
    models.Bed.deleteMany({}),
    models.Room.deleteMany({}),
    models.Floor.deleteMany({}),
    models.User.deleteMany({}),
  ]);

  console.log('Nixon PG database collections cleared successfully.');
  await disconnectDB();
};

if (require.main === module) {
  runReset()
    .then(() => process.exit(0))
    .catch(async (error) => {
      console.error('Reset failed:', error.message);
      await disconnectDB().catch(() => {});
      process.exit(1);
    });
}

module.exports = { runReset };
