// // utils/generateToken.js
// const jwt = require('jsonwebtoken');

// const generateToken = (id, role) => {
//   return jwt.sign({ id, role }, process.env.JWT_SECRET, {
//     expiresIn: process.env.JWT_EXPIRES_IN || '7d',
//   });
// };

// const sendTokenAsCookie = (res, user) => {
//   const token = generateToken(user._id, user.role);

//   const cookieOptions = {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
//     path: '/',
//     maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
//   };

//   // ✅ Sirf cookie set karo
//   res.cookie('token', token, cookieOptions);
// };

// module.exports = { generateToken, sendTokenAsCookie };


const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sendTokenAsCookie = (res, user) => {
  const token = generateToken(user._id, user.role);

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS required
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return token; // optional, if frontend wants to read
};

module.exports = { generateToken, sendTokenAsCookie };
