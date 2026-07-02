const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { upload } = require('../services/upload.service');
const uploadController = require('../controllers/upload.controller');

const router = express.Router();

router.post('/', protect, upload.single('file'), asyncHandler(uploadController.uploadFile));

module.exports = router;
