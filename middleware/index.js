const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

function authenticateToken(req, res, next) {
    // Get the token from the request header
    const token = req.header('x-auth-token');

    // If no token, return 401 Unauthorized
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach the user to the request object
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
}

module.exports = {
    authenticateToken,
    // ...existing exports...
};