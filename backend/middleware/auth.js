const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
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
        req.user = decoded;
        next();
    } catch (error) {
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
                message: 'Authentication failed.',
                error: 'AUTH_FAILED'
            });
        }
    }
};

module.exports = authMiddleware;