const express = require('express');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Security middleware
app.use(helmet()); // sets various HTTP headers for security

// Rate limiting – apply to all requests, but especially auth endpoints
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Body parsers
app.use(express.json());
app.use(cookieParser()); // to read cookies

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

// Centralized error handling
app.use(errorHandler);

module.exports = app;