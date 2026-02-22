const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware to verify access token from Authorization header
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ message: 'Access token missing' });
    }

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            // Token expired or invalid
            return res.status(403).json({ message: 'Invalid or expired access token' });
        }
        req.user = user; // attach user info to request
        next();
    });
};

module.exports = { authenticateToken };