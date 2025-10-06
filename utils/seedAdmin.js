// utils/seedAdmin.js
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env — skipping admin seed.');
      return;
    }
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('Admin user already exists.');
      return;
    }
    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
    console.log('Admin user created:', email);
  } catch (err) {
    console.error('Error creating admin user:', err);
  }
};

module.exports = seedAdmin;
