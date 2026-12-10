const mongoose = require('mongoose');
const { env } = require('./environment');
const logger = require('../utils/logger');

let isConnected = false;
let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    isConnected = true;
    logger.info('MongoDB connection established successfully');
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    logger.warn('MongoDB connection disconnected');
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    // Never log connection string / credentials
    logger.error('MongoDB connection error', { message: err.message });
  });
};

const connectDB = async (uriOverride) => {
  const uri = uriOverride || env.mongodbUri;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Database connection cannot be established.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = true;
    return mongoose.connection;
  } catch (err) {
    isConnected = false;
    logger.error('Failed to connect to MongoDB', { message: err.message });
    throw err;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info('MongoDB connection closed gracefully');
  }
};

const getDatabaseStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1 || isConnected,
    state: states[readyState] || 'unknown',
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
};

/**
 * Checks whether the connected MongoDB deployment supports multi-document ACID transactions
 * (replica set or mongos). Standalone MongoDB instances do not support sessions/transactions.
 */
const supportsTransactions = async () => {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return false;
    }
    const admin = mongoose.connection.db.admin();
    const info = await admin.command({ hello: 1 });
    return Boolean(info.setName || info.msg === 'isdbgrid');
  } catch {
    return false;
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
  supportsTransactions,
};
