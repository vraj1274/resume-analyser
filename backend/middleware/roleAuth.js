const jwt = require('jsonwebtoken');

// Middleware to check if user has required role
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            
            if (!authHeader) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Authentication required',
                    error: 'NO_TOKEN'
                });
            }

            const token = authHeader.split(' ')[1];
            
            if (!token) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid token format',
                    error: 'INVALID_TOKEN_FORMAT'
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Check if user has required role
            if (!allowedRoles.includes(decoded.role)) {
                return res.status(403).json({ 
                    success: false,
                    message: `Access denied. This feature is only available for ${allowedRoles.join(' or ')} users.`,
                    error: 'INSUFFICIENT_PERMISSIONS'
                });
            }

            req.user = decoded;
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ 
                    success: false,
                    message: 'Token has expired',
                    error: 'TOKEN_EXPIRED'
                });
            } else if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid token',
                    error: 'INVALID_TOKEN'
                });
            } else {
                return res.status(401).json({ 
                    success: false,
                    message: 'Authentication failed',
                    error: 'AUTH_FAILED'
                });
            }
        }
    };
};

module.exports = { requireRole };
