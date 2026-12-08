const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

// @desc    Upload single image
// @route   POST /api/upload
// @access  Public (so users can upload before signup, or you can protect it)
router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }

  // Return the path starting with /uploads so the frontend can access it directly
  res.json({
    message: 'Image uploaded successfully',
    imageUrl: `/uploads/${req.file.filename}`,
  });
});

module.exports = router;
