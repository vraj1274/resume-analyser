const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createUser, getUserByEmail, createOtpTable, saveOtp, verifyOtp } = require('../models/userModel');
const { sendOTP } = require('../services/emailService');

// Ensure OTP table exists
createOtpTable();

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

// ─── SIGNUP: Step 1 — validate details & send OTP ───────────────────────────
router.post('/signup/send-otp', async (req, res, next) => {
    try {
        const { name, email, password, role = 'candidate', phone } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email, and password are required', error: 'MISSING_FIELDS' });
        }
        if (role && !['candidate', 'recruiter'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role.', error: 'INVALID_ROLE' });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address', error: 'INVALID_EMAIL_FORMAT' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long', error: 'WEAK_PASSWORD' });
        }

        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists with this email address', error: 'USER_EXISTS' });
        }

        const otp = generateOtp();
        await saveOtp(email, otp);

        try {
            await sendOTP(email, otp, name);
            console.log(`✅ Signup OTP sent to ${email}`);
        } catch (mailErr) {
            console.error('❌ Failed to send OTP email:', mailErr.message);
            return res.status(500).json({
                success: false,
                message: `Failed to send OTP email: ${mailErr.message}`,
                error: 'EMAIL_SEND_FAILED',
            });
        }

        res.json({
            success: true,
            requiresOtp: true,
            message: `OTP sent to ${email}`,
            email,
        });
    } catch (error) {
        return next(error);
    }
});

// ─── SIGNUP: Step 2 — verify OTP & create account ───────────────────────────
router.post('/signup', async (req, res, next) => {
    try {
        const { name, email, password, role = 'candidate', phone, otp } = req.body || {};
        console.log('📥 SIGNUP REQUEST RECEIVED:', email);

        if (!name || !email || !password || !otp) {
            return res.status(400).json({ success: false, message: 'All fields including OTP are required', error: 'MISSING_FIELDS' });
        }

        // Verify OTP
        const valid = await verifyOtp(email, otp);
        if (!valid) {
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP. Please try again.', error: 'INVALID_OTP' });
        }

        // Double-check user doesn't exist (race condition guard)
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists with this email address', error: 'USER_EXISTS' });
        }

        const newUser = await createUser({ name, email, password, role, phone });
        console.log('User created successfully:', newUser.email);

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, message: 'Server configuration error.', error: 'JWT_SECRET_MISSING' });
        }

        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });
    } catch (error) {
        console.error('===== SIGNUP ERROR =====', error.message);
        return next(error);
    }
});

// ─── LOGIN: direct JWT (no OTP) ─────────────────────────────────────────────
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required', error: 'MISSING_FIELDS' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address', error: 'INVALID_EMAIL_FORMAT' });
        }

        const user = await getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ success: false, message: 'User is not registered. Please sign up first.', error: 'USER_NOT_FOUND' });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ success: false, message: 'Data mismatch. Please check your email and password.', error: 'INVALID_PASSWORD' });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, message: 'Server configuration error.', error: 'JWT_SECRET_MISSING' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('User logged in:', { id: user.id, email: user.email, role: user.role });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        return next(error);
    }
});

// ─── VERIFY TOKEN ────────────────────────────────────────────────────────────
router.get('/verify', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, message: 'Authentication required.', error: 'NO_TOKEN' });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'Invalid token format.', error: 'INVALID_TOKEN_FORMAT' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await getUserByEmail(decoded.email);

        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found. Please login again.', error: 'USER_NOT_FOUND' });
        }

        res.json({ success: true, message: 'Token is valid', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        console.error('Token verification error:', error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token has expired. Please login again.', error: 'TOKEN_EXPIRED' });
        }
        return res.status(401).json({ success: false, message: 'Invalid token. Please login again.', error: 'INVALID_TOKEN' });
    }
});

// ─── TEST EMAIL CONFIG (dev only) ────────────────────────────────────────────
router.post('/test-email', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'email required in body' });
    try {
        await sendOTP(email, '123456', 'Test User');
        res.json({ success: true, message: `Test OTP sent to ${email}` });
    } catch (err) {
        console.error('Test email error:', err.message);
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
