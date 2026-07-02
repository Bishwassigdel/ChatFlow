const { formatUpload } = require('../services/upload.service');

const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  res.status(201).json({ success: true, file: formatUpload(req.file, req) });
};

module.exports = { uploadFile };
