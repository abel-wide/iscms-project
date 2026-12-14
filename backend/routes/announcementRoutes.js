const express = require('express');
const router = express.Router();
const {
  createAnnouncement,
  getAllAnnouncements,
  getActiveAnnouncements,
  updateAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');
const { protect, allow } = require('../middleware/auth');

// Get active announcements for current user (everyone)
router.get('/active', protect, getActiveAnnouncements);

// Get all announcements (admin, registrar, teacher, head)
router.get(
  '/',
  protect,
  allow('admin', 'registrar', 'teacher', 'head'),
  getAllAnnouncements
);

// Create announcement (admin, registrar, teacher, head)
router.post(
  '/',
  protect,
  allow('admin', 'registrar', 'teacher', 'head'),
  createAnnouncement
);

// Update announcement (admin, registrar, teacher, head)
router.put(
  '/:id',
  protect,
  allow('admin', 'registrar', 'teacher', 'head'),
  updateAnnouncement
);

// Delete announcement (admin, registrar, teacher, head)
router.delete(
  '/:id',
  protect,
  allow('admin', 'registrar', 'teacher', 'head'),
  deleteAnnouncement
);

module.exports = router;