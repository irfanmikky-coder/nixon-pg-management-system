const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { env } = require('../config/environment');

const seedAdmin = async (overrides = {}) => {
  const name = overrides.name || env.adminSeed.name;
  const email = (overrides.email || env.adminSeed.email || '').toLowerCase().trim();
  const password = overrides.password || env.adminSeed.password;

  if (!name || !email || !password) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables are required to seed the Admin account.'
    );
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const existingByEmail = await User.findOne({ email });
  if (existingByEmail) {
    return { admin: existingByEmail, created: false };
  }

  const existingAdmin = await User.findOne({ role: 'ADMIN' });
  if (existingAdmin) {
    return { admin: existingAdmin, created: false };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.create({
    name,
    email,
    phone: overrides.phone || '9000000000',
    passwordHash,
    role: 'ADMIN',
    isActive: true,
  });

  return { admin, created: true };
};

module.exports = seedAdmin;
