// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');

// Define the registration route
// This will correspond to POST /api/users/register
router.post('/register', registerUser);

// Define the login route
// This will correspond to POST /api/users/login
router.post('/login', loginUser);

module.exports = router;