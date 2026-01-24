const jwt = require('jsonwebtoken');

// Add this function if not present (or adapt to wrap your existing token-check function)
function authenticateToken(req, res, next) {
	// ...existing code...
	// minimal token-check example (keep your existing logic if you have one)
	const authHeader = req.headers['authorization'] || req.headers['Authorization'];
	const token = authHeader && authHeader.split(' ')[1];
	if (!token) return res.status(401).json({ error: 'No token provided' });
	try {
		const secret = process.env.JWT_SECRET || 'secret';
		const decoded = jwt.verify(token, secret);
		req.user = decoded;
		return next();
	} catch (err) {
		return res.status(403).json({ error: 'Invalid token' });
	}
}

// Ensure authenticateToken is exported
module.exports = {
	// ...existing exports...
	authenticateToken,
};