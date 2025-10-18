// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const passport = require('passport');
const crypto = require('crypto');
const User = require('../models/userModel');
const { sendTokenAsCookie } = require('../utils/generateToken');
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
const GoogleStrategy = require('passport-google-oauth20').Strategy;

// =====================================
// GOOGLE STRATEGY CONFIG
// =====================================
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        const photo = profile.photos?.[0]?.value || null;

        let user = await User.findOne({ email });

        if (!user) {
          // New Google user
          user = await User.create({
            name: profile.displayName,
            email,
            password: crypto.randomBytes(16).toString('hex'),
            role: 'user',
            avatar: photo, // ✅ Save photo
          });
        } else {
          // Update avatar if missing
          if (!user.avatar && photo) {
            user.avatar = photo;
            await user.save();
          }
        }

        return done(null, user);
      } catch (err) {
        console.error('Google Strategy Error:', err);
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});

// =====================================
// ROUTES
// =====================================

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/logout', logout);

// Protected routes
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

// Admin route (for testing)
router.get('/admin-only', protect, isAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access granted ✅',
  });
});

// =====================================
// GOOGLE AUTH ROUTES
// =====================================
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account',
  })
);

// router.get(
//   '/google/callback',
//   passport.authenticate('google', {
//     session: false,
//     failureRedirect: '/login',
//   }),
//   (req, res) => {
//     const user = req.user;
//     if (!user) {
//       return res.status(500).json({ success: false, message: 'User authentication failed' });
//     }

//     try {
//       // ✅ Set JWT cookie
//       sendTokenAsCookie(res, user);

//       // ✅ Redirect with all info including image
//       const redirectUrl = `${process.env.FRONTEND_URL}/auth/success?name=${encodeURIComponent(
//         user.name
//       )}&email=${encodeURIComponent(user.email)}&image=${encodeURIComponent(user.avatar || '')}`;

//       console.log('Redirecting to:', redirectUrl);
//       return res.redirect(redirectUrl);
//     } catch (err) {
//       console.error('Redirect Error:', err);
//       res.status(500).json({ success: false, message: 'Failed to redirect' });
//     }
//   }
// );

// routes/authRoutes.js - ONLY CHANGE GOOGLE CALLBACK
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/login',
  }),
  (req, res) => {
    const user = req.user;
    if (!user) {
      return res.status(500).json({ success: false, message: 'User authentication failed' });
    }

    try {
      // ✅ Generate token
      const token = require('jsonwebtoken').sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // ✅ Set JWT cookie (backend domain ke liye)
      sendTokenAsCookie(res, user);

      // ✅ Redirect with TOKEN + all info
      const redirectUrl = `${process.env.FRONTEND_URL}/auth/success?name=${encodeURIComponent(
        user.name
      )}&email=${encodeURIComponent(user.email)}&image=${encodeURIComponent(user.avatar || '')}&token=${token}&role=${user.role}`;

      console.log('Redirecting to:', redirectUrl);
      return res.redirect(redirectUrl);
    } catch (err) {
      console.error('Redirect Error:', err);
      res.status(500).json({ success: false, message: 'Failed to redirect' });
    }
  }
);

module.exports = router;
