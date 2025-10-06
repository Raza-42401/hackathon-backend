// utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sendTokenAsCookie = (res, user, statusCode = 200) => {
  const token = generateToken(user._id);
  const cookieOptions = {
    httpOnly: true,
    // secure: true in production (HTTPS)
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  res.cookie('token', token, cookieOptions);
  // return minimal user info
  res.status(statusCode).json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

module.exports = { generateToken, sendTokenAsCookie };
