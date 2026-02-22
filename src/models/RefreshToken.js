const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, { timestamps: true }); // includes createdAt for potential cleanup

// Index for automatic expiration (TTL) – MongoDB will delete expired tokens automatically
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);


/*
TTL Index:
- index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
- 1 → ascending order (MongoDB index direction)
- expireAfterSeconds: 0 → document is eligible for deletion exactly when expiresAt passes. (No extra delay)
- MongoDB checks approximately every 60 seconds whether expired or not, so deletion may be delayed slightly. It may have background process that runs every minute to check for expired documents and delete them. So, while the token will be deleted shortly after it expires, there may be a delay of up to a minute before it is actually removed from the database.
*/