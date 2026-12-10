const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const ApiError = require('../utils/ApiError');
const { env } = require('../config/environment');

const baseUploadDir = path.resolve(__dirname, '..', env.uploadDir);
const roomsUploadDir = path.join(baseUploadDir, 'rooms');
const documentsUploadDir = path.join(baseUploadDir, 'documents');
const receiptsUploadDir = path.join(baseUploadDir, 'receipts');

[roomsUploadDir, documentsUploadDir, receiptsUploadDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const ALLOWED_DOC_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const ALLOWED_DOC_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

const createDiskStorage = (targetDir) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeName = `${crypto.randomUUID()}${ext}`;
      cb(null, safeName);
    },
  });

const roomImageUpload = multer({
  storage: createDiskStorage(roomsUploadDir),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_IMAGE_MIME.includes(file.mimetype) || !ALLOWED_IMAGE_EXT.includes(ext)) {
      return cb(ApiError.badRequest('Only JPG, JPEG, PNG, and WEBP images are allowed for room photos'));
    }
    return cb(null, true);
  },
});

const privateDocUpload = multer({
  storage: createDiskStorage(documentsUploadDir),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_DOC_MIME.includes(file.mimetype) || !ALLOWED_DOC_EXT.includes(ext)) {
      return cb(ApiError.badRequest('Only PDF, JPG, JPEG, PNG, and WEBP files are allowed'));
    }
    return cb(null, true);
  },
});

const receiptUpload = multer({
  storage: createDiskStorage(receiptsUploadDir),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_DOC_MIME.includes(file.mimetype) || !ALLOWED_DOC_EXT.includes(ext)) {
      return cb(ApiError.badRequest('Only PDF, JPG, JPEG, PNG, and WEBP files are allowed for receipts'));
    }
    return cb(null, true);
  },
});

/**
 * Safely deletes a file inside an allowed upload subdirectory, preventing path traversal.
 */
const safeDeleteUpload = (subFolder, storedFileName) => {
  if (!storedFileName) return;
  const folderMap = {
    rooms: roomsUploadDir,
    documents: documentsUploadDir,
    receipts: receiptsUploadDir,
  };
  const rootDir = folderMap[subFolder];
  if (!rootDir) return;

  const baseName = path.basename(storedFileName);
  const fullPath = path.resolve(rootDir, baseName);
  if (!fullPath.startsWith(rootDir + path.sep)) {
    return;
  }
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

/**
 * Resolves a stored private document safely inside documentsUploadDir.
 */
const resolvePrivateDocumentPath = (storedFileName) => {
  const baseName = path.basename(storedFileName || '');
  if (!baseName) return null;
  const fullPath = path.resolve(documentsUploadDir, baseName);
  if (!fullPath.startsWith(documentsUploadDir + path.sep)) {
    return null;
  }
  return fullPath;
};

module.exports = {
  roomsUploadDir,
  documentsUploadDir,
  receiptsUploadDir,
  roomImageUpload,
  privateDocUpload,
  receiptUpload,
  safeDeleteUpload,
  resolvePrivateDocumentPath,
};
