const app = require('./app');
const { env, validateRuntimeEnv } = require('./config/environment');
const { connectDB, disconnectDB } = require('./config/db');
const logger = require('./utils/logger');

let server;

const startServer = async () => {
  try {
    validateRuntimeEnv();
    await connectDB();

    server = app.listen(env.port, () => {
      logger.info(`Nixon PG backend server running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    logger.error('Fatal startup error — server will not start without database and required config', {
      message: error.message,
    });
    process.exit(1);
  }
};

const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Closing server and database connections...`);
  if (server) {
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
  } else {
    await disconnectDB().catch(() => {});
    process.exit(0);
  }
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();
