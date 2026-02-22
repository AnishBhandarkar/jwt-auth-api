const crypto = require('crypto');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate access token (JWT) – short lived
const generateAccessToken = (user) => {
    // Payload should contain minimal, non‑sensitive info
    return jwt.sign(
        {
            userId: user._id,
            email: user.emailId,
            firstName: user.firstName,
            lastName: user.lastName
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' } // short expiration
    );
};

// Generate a cryptographically strong random string for refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(40).toString('hex'); // 80 hex chars = 320 bits
};

// Hash the refresh token before storing in DB for security
const hashToken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    hashToken
};