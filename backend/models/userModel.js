const pool = require('../config/db.js');
const bcrypt = require('bcryptjs');

const createUsersTable = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS userdata (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                phone VARCHAR(100),
                role VARCHAR(20) DEFAULT 'candidate' CHECK (role IN ('candidate', 'recruiter')),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        // console.log('Users table created successfully');
    } catch (error) {
        console.error('Error creating users table:', error);
    }
};

const createOtpTable = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS otp_verifications (
                id SERIAL PRIMARY KEY,
                email VARCHAR(100) NOT NULL,
                otp VARCHAR(6) NOT NULL,
                expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
    } catch (error) {
        console.error('Error creating otp_verifications table:', error);
    }
};

const saveOtp = async (email, otp) => {
    // Invalidate any existing unused OTPs for this email
    await pool.query(
        `UPDATE otp_verifications SET used = TRUE WHERE email = $1 AND used = FALSE`,
        [email]
    );
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await pool.query(
        `INSERT INTO otp_verifications (email, otp, expires_at) VALUES ($1, $2, $3)`,
        [email, otp, expiresAt]
    );
};

const verifyOtp = async (email, otp) => {
    const result = await pool.query(
        `SELECT * FROM otp_verifications
         WHERE email = $1 AND otp = $2 AND used = FALSE AND expires_at > NOW()
         ORDER BY created_at DESC LIMIT 1`,
        [email, otp]
    );
    if (result.rows.length === 0) return false;
    // Mark as used
    await pool.query(
        `UPDATE otp_verifications SET used = TRUE WHERE id = $1`,
        [result.rows[0].id]
    );
    return true;
};

const createUser = async (userData) => {
    const { name, email, password, role = 'candidate', phone } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query(
            'INSERT INTO userdata (name, email, password, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
            [name, email, hashedPassword, phone || null, role]
        );
        return result.rows[0];
    } catch (error) {
        throw error;
    }
};

const getUserByEmail = async (email) => {
    try {
        const result = await pool.query(
            'SELECT * FROM userdata WHERE email = $1',
            [email]
        );
        return result.rows[0];
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createUsersTable,
    createOtpTable,
    saveOtp,
    verifyOtp,
    createUser,
    getUserByEmail
};