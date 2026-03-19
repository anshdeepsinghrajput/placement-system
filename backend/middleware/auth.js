const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const defaultSecret = process.env.JWT_SECRET || 'fallback_secret_key_123';
    const verified = jwt.verify(token.replace('Bearer ', ''), defaultSecret);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

const verifyRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access restricted to ' + roles.join(', ') });
    }
    next();
  };
};

module.exports = { verifyToken, verifyRole };
