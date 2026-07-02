const path = require('path');
const fs = require('fs');
const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const uploadPath = path.resolve(__dirname, '../../', env.uploadDir);
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadPath),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.maxFileSize },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|pdf|txt|md|doc|docx/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype.split('/')[1] || '');
    if (ext || mime) cb(null, true);
    else cb(ApiError.badRequest('File type not allowed'));
  },
});

function formatUpload(file, req) {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return {
    id: file.filename,
    name: file.originalname,
    type: file.mimetype,
    url: `${baseUrl}/uploads/${file.filename}`,
    size: file.size,
  };
}

module.exports = { upload, formatUpload, uploadPath };
