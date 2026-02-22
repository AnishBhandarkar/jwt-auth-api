const User = require('../models/User');

exports.profile = async (req, res) => {
    // req.user is set by authenticateToken middleware
    try {
        // Optionally fetch fresh user data from DB (if you need updated info)
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (err) {
        next(err);
    }
};