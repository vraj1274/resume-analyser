const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createUser, getUserByEmail } = require('../models/userModel');

// Signup Route
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input fields
        if (!name || !email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Name, email, and password are required',
                error: 'MISSING_FIELDS'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: 'Please enter a valid email address',
                error: 'INVALID_EMAIL_FORMAT'
            });
        }

        // Validate password strength
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false,
                message: 'Password must be at least 6 characters long',
                error: 'WEAK_PASSWORD'
            });
        }

        // Check if user already exists
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                message: 'User already exists with this email address',
                error: 'USER_EXISTS'
            });
        }

        // Create new user
        const newUser = await createUser({ name, email, password });
        
        // Check if JWT_SECRET is configured
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured');
            return res.status(500).json({ 
                success: false,
                message: 'Server configuration error. Please contact administrator.',
                error: 'JWT_SECRET_MISSING'
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Ensure we have all required user data
        if (!newUser || !newUser.id || !newUser.name || !newUser.email) {
            console.error('Invalid user data returned from database:', newUser);
            return res.status(500).json({ 
                success: false,
                message: 'Error retrieving user data after creation',
                error: 'INVALID_USER_DATA'
            });
        }

        console.log('User created successfully:', { id: newUser.id, email: newUser.email });
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        
        // Handle specific database errors
        if (error.code === '23505') { // PostgreSQL unique violation
            return res.status(400).json({ 
                success: false,
                message: 'User already exists with this email address',
                error: 'USER_EXISTS'
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: 'Error creating user. Please try again.',
            error: 'SERVER_ERROR'
        });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input fields
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Email and password are required',
                error: 'MISSING_FIELDS'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: 'Please enter a valid email address',
                error: 'INVALID_EMAIL_FORMAT'
            });
        }

        // Check if user exists
        const user = await getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: 'User is not registered. Please sign up first.',
                error: 'USER_NOT_FOUND'
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ 
                success: false,
                message: 'Data mismatch. Please check your email and password.',
                error: 'INVALID_PASSWORD'
            });
        }

        // Check if JWT_SECRET is configured
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured');
            return res.status(500).json({ 
                success: false,
                message: 'Server configuration error. Please contact administrator.',
                error: 'JWT_SECRET_MISSING'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('User logged in successfully:', { id: user.id, email: user.email });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Internal server error during login. Please try again.',
            error: 'SERVER_ERROR'
        });
    }
});

// Verify Token Route
router.get('/verify', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({ 
                success: false,
                message: 'Authentication required. Please provide a valid token.',
                error: 'NO_TOKEN'
            });
        }

        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                success: false,
                message: 'Invalid token format. Please provide a valid Bearer token.',
                error: 'INVALID_TOKEN_FORMAT'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get fresh user data from database
        const user = await getUserByEmail(decoded.email);
        
        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: 'User not found. Please login again.',
                error: 'USER_NOT_FOUND'
            });
        }

        res.json({
            success: true,
            message: 'Token is valid',
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Token verification error:', error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: 'Token has expired. Please login again.',
                error: 'TOKEN_EXPIRED'
            });
        } else if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false,
                message: 'Invalid token. Please login again.',
                error: 'INVALID_TOKEN'
            });
        } else {
            return res.status(401).json({ 
                success: false,
                message: 'Token verification failed.',
                error: 'TOKEN_VERIFICATION_FAILED'
            });
        }
    }
});

module.exports = router;