const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_123';

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { id, password, loginType } = req.body; // enrollment_no mapped to id in frontend
        
        // Fetch user from DB
        const result = await db.query('SELECT * FROM users WHERE enrollment_no = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'User not found' });
        }
        
        const user = result.rows[0];

        if (loginType === 'student' && user.role !== 'student') {
            return res.status(403).json({ error: 'Access denied: Please use the TNP & Admin login page.' });
        }

        if (loginType === 'tnp' && user.role === 'student') {
            return res.status(403).json({ error: 'Access denied: Please use the Student login page.' });
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked. Contact Admin.' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid password' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, enrollment_no: user.enrollment_no, role: user.role, is_first_login: user.is_first_login },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                enrollment_no: user.enrollment_no,
                role: user.role,
                is_first_login: user.is_first_login
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Change Password (forced for first login)
router.post('/change-password', verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        // Validate new password rules
        const rules = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!rules.test(newPassword)) {
            return res.status(400).json({ error: 'Password does not meet complexity requirements' });
        }

        const result = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
        const user = result.rows[0];

        const validPassword = await bcrypt.compare(currentPassword, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid current password' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await db.query(
            'UPDATE users SET password = $1, is_first_login = false WHERE id = $2',
            [hashedPassword, req.user.id]
        );

        res.json({ message: 'Password updated successfully. Please log in again.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
