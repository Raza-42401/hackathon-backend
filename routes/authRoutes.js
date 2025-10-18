

// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const passport = require("passport");
const crypto = require("crypto");
const User = require("../models/userModel");
const { sendTokenAsCookie } = require("../utils/generateToken");
const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware"); // ✅ only protect imported now
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const jwt = require("jsonwebtoken");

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
          // Create new Google user
          user = await User.create({
            name: profile.displayName,
            email,
            password: crypto.randomBytes(16).toString("hex"),
            role: "user",
            avatar: photo,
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
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/logout", logout);

// ✅ Protected user routes
router.get("/me", protect, getMe);
router.put("/update-password", protect, updatePassword);

// ✅ Example route: Logged-in users only (replaces admin route)
router.get("/dashboard", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome ${req.user.name}! You are logged in.`,
    user: req.user,
  });
});

// =====================================
// GOOGLE AUTH ROUTES
// =====================================
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),
  (req, res) => {
    const user = req.user;
    if (!user) {
      return res
        .status(500)
        .json({ success: false, message: "User authentication failed" });
    }

    try {
      // ✅ Generate JWT token
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      // ✅ Set cookie in backend
      sendTokenAsCookie(res, user);

      // ✅ Redirect to frontend (admin page since user logged in)
      const redirectUrl = `${process.env.FRONTEND_URL}/auth/success?name=${encodeURIComponent(
        user.name
      )}&email=${encodeURIComponent(
        user.email
      )}&image=${encodeURIComponent(
        user.avatar || ""
      )}&token=${token}&role=${user.role}`;

      return res.redirect(redirectUrl);
    } catch (err) {
      res.status(500).json({ success: false, message: "Failed to redirect" });
    }
  }
);

module.exports = router;
