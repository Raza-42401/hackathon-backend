require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const seedAdmin = require('./utils/seedAdmin');
const session = require('express-session');
const passport = require('passport');

const app = express();

// ------------------ Connect MongoDB ------------------
const db = connectDB();
db.then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err.message));

// ------------------ Session Store ------------------
// app.use(
//   session({
//     secret: process.env.JWT_SECRET,
//     resave: false,
//     saveUninitialized: false,
//     store: new session.MemoryStore(), // Use memory store directly
//     cookie: {
//       maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
//       secure: process.env.NODE_ENV === 'development' ? false : true,
//       sameSite: 'lax',
//     },
//   })
// );

// Update code
app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new session.MemoryStore(),
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production', // HTTPS in production
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      httpOnly: true,
    },
  })
);


// ------------------ Passport Middleware ------------------
app.use(passport.initialize());
app.use(passport.session());

// ------------------ Middlewares ------------------
app.use(express.json());
app.use(cookieParser());

// ✅ Allow Authorization header in CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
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