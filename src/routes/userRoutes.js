const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authHandler');

router.get('/profile', authenticateToken, userController.profile);

module.exports = router;