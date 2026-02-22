const bcrypt = require("bcrypt");
const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, hashToken } = require('../utils/tokenUtils');
const RefreshToken = require('../models/RefreshToken');

exports.signup = async (req, res, next) => {
    try {

        const { emailId, password, ...rest } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ emailId });
        if (existingUser) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            ...rest,
            emailId,
            password: hashedPassword
        });
        await user.save();

        // Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshTokenPlain = generateRefreshToken();

        // Hash the refresh token and store in DB
        const hashedToken = hashToken(refreshTokenPlain);
        const refreshTokenDoc = new RefreshToken({
            token: hashedToken,
            user: user._id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });
        await refreshTokenDoc.save();


        // Set refresh token as HTTP‑only cookie
        res.cookie('refreshToken', refreshTokenPlain, {
            httpOnly: true,
            // secure: process.env.NODE_ENV === 'production', // HTTPS only in production
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days, must match expiresAt
        });

        // Send access token in response body
        res.status(201).json({
            message: 'User created successfully',
            accessToken,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.emailId
            }
        });

    } catch (err) {
        next(err);
    }
};


exports.login = async (req, res, next) => {
    try {
        const { emailId, password } = req.body;

        // Find user by email
        const user = await User.findOne({ emailId });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshTokenPlain = generateRefreshToken();

        // Hash and store refresh token
        const hashedToken = hashToken(refreshTokenPlain);
        const refreshTokenDoc = new RefreshToken({
            token: hashedToken,
            user: user._id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });
        await refreshTokenDoc.save();

        // Set cookie
        res.cookie('refreshToken', refreshTokenPlain, {
            httpOnly: true,
            // secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            message: 'Login successful',
            accessToken,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.emailId
            }
        });

    } catch (err) {
        next(err);
    }
};


exports.logout = async (req, res) => {
    try {
        // Get refresh token from cookie
        const refreshTokenPlain = req.cookies.refreshToken;
        if (!refreshTokenPlain) {
            return res.status(400).json({ message: 'No refresh token provided' });
        }

        // Hash it to find in DB
        const hashedToken = hashToken(refreshTokenPlain);

        // Delete the refresh token document
        await RefreshToken.findOneAndDelete({ token: hashedToken });

        // Clear the cookie
        res.clearCookie('refreshToken', {
            httpOnly: true,
            // secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        res.json({ message: 'Logged out successfully' });
    } catch (err) {
        next(err);
    }

    /*
    Note:
        Access token is not stored server-side, so we can't invalidate it immediately. 
        It will expire on its own (e.g., after 15 minutes). Or explicitly clear it on client side.
    */
};


exports.refresh = async (req, res) => {
    try {
        // Get refresh token from cookie
        const refreshTokenPlain = req.cookies.refreshToken;
        if (!refreshTokenPlain) {
            return res.status(401).json({ message: 'Refresh token missing' });
        }

        // Hash it
        const hashedToken = hashToken(refreshTokenPlain);

        // Find in DB and ensure it's not expired (expiresAt handled by TTL index, but we check manually)
        const tokenDoc = await RefreshToken.findOne({ token: hashedToken });
        if (!tokenDoc) {
            return res.status(403).json({ message: 'Invalid refresh token' });
        }

        // Check expiration manually (in case TTL hasn't run yet)
        if (tokenDoc.expiresAt < new Date()) {
            await RefreshToken.deleteOne({ _id: tokenDoc._id }); // clean up
            return res.status(403).json({ message: 'Refresh token expired' });
        }

        // Token is valid – get user ID
        const userId = tokenDoc.user;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const newAccessToken = generateAccessToken(user);

        // (Optional) You could also rotate the refresh token here, but per request we are not doing rotation now.
        // So we keep the same refresh token and just send a new access token.

        // Send new access token
        res.json({
            accessToken: newAccessToken
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};