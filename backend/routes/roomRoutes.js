const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/environment');
const { extractToken } = require('../middleware/authMiddleware');
const roomController = require('../controllers/roomController');
const bedController = require('../controllers/bedController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { createRoomValidator, updateRoomValidator } = require('../validators/roomValidator');
const { roomImageUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Optional authentication so public visitors browse rooms while ADMIN can request includeInactive=true
const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.sub);
      if (user && user.isActive) req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens on public room read
  }
  next();
};

router.get('/availability', optionalAuth, roomController.listRooms);
router.get('/', optionalAuth, roomController.listRooms);
router.get('/:roomId/beds', protect, authorize('ADMIN'), validateObjectIdParam('roomId'), bedController.getBedsByRoom);
router.get('/:id', validateObjectIdParam('id'), roomController.getRoom);

router.post(
  '/',
  protect,
  authorize('ADMIN'),
  createRoomValidator,
  validateRequest,
  roomController.createRoom
);
router.put(
  '/:id',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  updateRoomValidator,
  validateRequest,
  roomController.updateRoom
);
router.post(
  '/:id/images',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  roomImageUpload.array('images', 5),
  roomController.uploadRoomImages
);
router.delete(
  '/:id/images/:filename',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  roomController.deleteRoomImage
);
router.delete(
  '/:id',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  roomController.deleteRoom
);

module.exports = router;
