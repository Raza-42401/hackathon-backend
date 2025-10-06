// routes/authRoutes.js
const express = require('express');
const router = express.Router();

const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  getMe,
} = require('../controllers/authController');

const { protect, isAdmin } = require('../middlewares/authMiddleware');

// ---------- Public Routes ----------
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/logout', logout);

// ---------- Protected User Routes ----------
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

// ---------- Admin Test Route ----------
router.get('/admin-only', protect, isAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access granted ✅',
  });
});

module.exports = router;
