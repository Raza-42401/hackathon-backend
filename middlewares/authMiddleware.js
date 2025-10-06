// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const asyncHandler = require('express-async-handler');

// ------------------ Protect Middleware ------------------
const protect = asyncHandler(async (req, res, next) => {
  let token;

  console.log("🧩 Headers Received:", req.headers); // Debugging

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found');
      }

      return next();
    } catch (error) {
      console.error('❌ Token verification failed:', error.message);
      res.status(401);
      throw new Error('Not authorized, invalid token');
    }
  }

  // If no token found
  console.log('❌ No token found in header');
  res.status(401);
  throw new Error('Not authorized, no token');
});

// ------------------ Admin Middleware ------------------
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({
    success: false,
    message: 'Access denied: Admins only ❌',
  });
};

module.exports = { protect, isAdmin };
