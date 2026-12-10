# 18 – File Handling and Upload Security

## 1. Purpose
Explains safe file uploads using Node.js `fs`, `path`, `crypto`, and `multer` in [`backend/middleware/uploadMiddleware.js`](../backend/middleware/uploadMiddleware.js).

## 2. Separation of Public vs Private Files
- **Public Room Photos (`backend/uploads/rooms/`):** Served via `express.static(roomsUploadDir)` at `/uploads/rooms/<uuid>.<ext>` so visitors can preview rooms.
- **Private Identity Documents (`backend/uploads/documents/`):** **NEVER** served via `express.static`. Accessible only via `GET /api/customers/:id/document`, protected by `protect` + `authorize('ADMIN')`.
- **Expense Receipts (`backend/uploads/receipts/`):** Stored privately for Admin audit records.

## 3. Security Controls Implemented
- **Safe Random Filenames:** Uses `crypto.randomUUID() + ext`—never trusts user-supplied filenames.
- **MIME & Extension Allowlist:** Room images allow only `.jpg, .jpeg, .png, .webp`; documents/receipts allow `.pdf, .jpg, .jpeg, .png, .webp`.
- **Size Limit:** Maximum `5 MB` per uploaded file (`LIMIT_FILE_SIZE` mapped to `400 Bad Request`).
- **Path Traversal Prevention:** `safeDeleteUpload()` and `resolvePrivateDocumentPath()` normalize with `path.basename()` and verify `fullPath.startsWith(rootDir + path.sep)`.
