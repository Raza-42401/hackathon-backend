// controllers/authController.js
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const sendEmail = require('../utils/sendEmail');
const { generateToken } = require('../utils/generateToken');

// Helper: Password validation
const validatePassword = (pw) => pw && pw.length >= 8;

// ===============================
// REGISTER (User Signup)
// ===============================
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    if (!validatePassword(password))
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    await User.create({
      name,
      email: email.toLowerCase(),
      password, // plain, pre-save hook will hash it
      role: 'user',
    });

    return res.status(201).json({
      success: true,
      message: 'Registered successfully. Please login.',
    });
  } catch (err) {
    console.error('Register Error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// ===============================
// LOGIN
// ===============================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user)
      return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch)
      return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// ===============================
// LOGOUT
// ===============================
const logout = async (req, res) => {
  try {
    res.cookie('token', '', { maxAge: 0 });
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ===============================
// FORGOT PASSWORD
// ===============================
// ===============================
// FORGOT PASSWORD
// ===============================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email)
      return res.status(400).json({ success: false, message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(404).json({ success: false, message: 'No user found with that email' });

    const resetToken = crypto.randomBytes(20).toString('hex'); // plain token
const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex'); // save in DB

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    console.log('Hashed token saved in DB:', user.resetPasswordToken);
console.log('Expire time:', user.resetPasswordExpire);



    // ✅ Use backend URL instead of frontend URL for Postman testing
    const resetUrl = `${process.env.BACKEND_URL}/api/auth/reset-password/${resetToken}`;
    const message = `Click the link below to reset your password:\n\n${resetUrl}\n\nIf you didn't request this, ignore it.`;

    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      text: message,
      html: `<p>Click to reset password (valid for 1 hour): <a href="${resetUrl}">${resetUrl}</a></p>`,
    });

    return res.json({ success: true, message: 'Password reset email sent successfully' });
  } catch (err) {
    console.error('Forgot Password Error:', err);
    return res.status(500).json({ success: false, message: 'Error sending reset email' });
  }
};


// ===============================
// RESET PASSWORD
// ===============================
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
console.log('Token from URL:', token); // token jo Postman me bheja
console.log('Hashed token:', hashedToken); // hashed token
const user = await User.findOne({
  resetPasswordToken: hashedToken,
  resetPasswordExpire: { $gt: Date.now() },
}).select('+resetPasswordToken');

console.log('User found:', user);
    if (!user)
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    const { password } = req.body;
    if (!validatePassword(password))
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });

    user.password = password; // plain, will hash before save
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    console.log('Current time:', Date.now());
console.log('Reset expire:', user?.resetPasswordExpire);


    return res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    console.error('Reset Password Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ===============================
// UPDATE PASSWORD
// ===============================
const updatePassword = async (req, res) => {
  try {
    const userId = req.user._id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Both current and new passwords are required' });

    if (!validatePassword(newPassword))
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long' });

    const user = await User.findById(userId).select('+password');
    const matched = await user.matchPassword(currentPassword);
    if (!matched)
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    user.password = newPassword; // plain, will hash in pre-save
    await user.save();

    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Update Password Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ===============================
// GET CURRENT USER
// ===============================
const getMe = async (req, res) => {
  try {
    return res.json({ success: true, user: req.user });
  } catch (err) {
    console.error('GetMe Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ===============================
// EXPORTS
// ===============================
module.exports = {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  getMe,
};
