const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { protect, authorize } = require('../middleware/auth');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.use(protect, authorize('admin', 'moderator'));

router.get('/stats', asyncHandler(adminController.stats));
router.get('/users', asyncHandler(adminController.listUsers));
router.patch('/users/:id/role', asyncHandler(adminController.updateUserRole));

module.exports = router;
