const fs = require('fs');
const path = require('path');

const logsDir = path.resolve(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const sanitizeMeta = (meta) => {
  if (!meta || typeof meta !== 'object') return meta;
  const redactedKeys = ['password', 'passwordHash', 'token', 'jwt', 'authorization', 'mongodbUri', 'secret'];
  const clone = { ...meta };
  for (const key of Object.keys(clone)) {
    if (redactedKeys.some((rk) => key.toLowerCase().includes(rk.toLowerCase()))) {
      clone[key] = '[REDACTED]';
    }
  }
  return clone;
};

const formatEntry = (level, message, meta) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
  };
  if (meta !== undefined) {
    entry.meta = sanitizeMeta(meta);
  }
  return JSON.stringify(entry);
};

const writeLog = (level, message, meta) => {
  if (process.env.NODE_ENV === 'test' && level !== 'error') {
    return;
  }
  const line = formatEntry(level, message, meta);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }

  try {
    const file = level === 'error' ? 'error.log' : 'app.log';
    fs.appendFileSync(path.join(logsDir, file), `${line}\n`, 'utf8');
  } catch {
    // Avoid crashing application if log file write fails
  }
};

module.exports = {
  info: (message, meta) => writeLog('info', message, meta),
  warn: (message, meta) => writeLog('warn', message, meta),
  error: (message, meta) => writeLog('error', message, meta),
};
