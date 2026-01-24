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
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        // console.log('Users table created successfully');
    } catch (error) {
        console.error('Error creating users table:', error);
    }
};

const createUser = async (userData) => {
    const { name, email, password } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    try {
        const result = await pool.query(
            'INSERT INTO userdata (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
            [name, email, hashedPassword]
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
    createUser,
    getUserByEmail
};