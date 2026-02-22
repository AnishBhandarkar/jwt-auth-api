const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/signup', authController.signup);
router.post('/login', authController.login);

// Both changes server state thats why we are using POST method.
router.post('/logout', authController.logout); // no auth needed, uses cookie
router.post('/refresh', authController.refresh); // no auth needed, uses cookie

module.exports = router;