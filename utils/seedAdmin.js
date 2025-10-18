// utils/seedAdmin.js
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      return;
    }
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      return;
    }
    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
  } catch (err) {
  }
};

module.exports = seedAdmin;
