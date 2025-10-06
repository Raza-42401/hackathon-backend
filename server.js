// server.js
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const seedAdmin = require('./utils/seedAdmin');

const app = express();

// ------------------ Connect MongoDB ------------------
connectDB();

// ------------------ Middlewares ------------------
app.use(express.json());
app.use(cookieParser());

// ✅ Allow Authorization header in CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'], // ✅ important
  credentials: true,
}));

// ------------------ Routes ------------------
app.use('/api/auth', authRoutes);

// ------------------ Seed Admin User Once ------------------
seedAdmin();

// ------------------ Server Listen ------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
