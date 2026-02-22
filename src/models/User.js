const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true }); // adds createdAt and updatedAt

module.exports = mongoose.model('User', userSchema);

/*
{
    "firstName": "Luffy",
    "lastName": "JoyBoy",
    "emailId": "joy@boy.com",
    "password": "123"
}


*/