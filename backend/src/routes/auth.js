const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Simple in-memory user store (replace with database queries in production)
const users = [
  { id: 1, username: 'Admin', password: 'admin123' },
  { id: 2, username: 'Manager', password: 'manager123' },
  { id: 3, username: 'User', password: 'user123' }
];

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Find user
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // In a real application, create a JWT token here
    const token = `token_${user.id}_${Date.now()}`;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username
      },
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
});

module.exports = router;
