const express = require('express');
const bedController = require('../controllers/bedController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { createBedValidator, updateBedValidator } = require('../validators/bedValidator');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.get('/', bedController.listBeds);
router.get('/:id', validateObjectIdParam('id'), bedController.getBed);
router.post('/', createBedValidator, validateRequest, bedController.createBed);
router.put('/:id', validateObjectIdParam('id'), updateBedValidator, validateRequest, bedController.updateBed);
router.delete('/:id', validateObjectIdParam('id'), bedController.deleteBed);

module.exports = router;
