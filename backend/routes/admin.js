const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Manage Students: Block / Unblock / Delete
router.put('/students/:enrollment_no/status', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const { status } = req.body; // 'active' or 'blocked'
        await db.query('UPDATE users SET status = $1 WHERE enrollment_no = $2 AND role = $3', [status, req.params.enrollment_no, 'student']);

        if (status === 'blocked') {
            // "Cannot apply to jobs", "Removed from ongoing drives" based on requirements
            // Delete all non-completed applications or change status to rejected
            await db.query("UPDATE applications SET status = 'rejected' WHERE enrollment_no = $1", [req.params.enrollment_no]);
        }
        
        res.json({ message: `Student status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Manage TNP Staff: Create
router.post('/staff', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const { username, password } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await db.query(
            'INSERT INTO users (enrollment_no, password, role) VALUES ($1, $2, $3)',
            [username, hashedPassword, 'tnp']
        );
        res.json({ message: 'TNP Staff account created' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Manage TNP Staff: Delete
router.delete('/staff/:username', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        await db.query("DELETE FROM users WHERE enrollment_no = $1 AND role = 'tnp'", [req.params.username]);
        res.json({ message: 'TNP Staff deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Manage Companies: Get All
router.get('/companies', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM companies ORDER BY company_id DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Manage Companies: Approve / Reject
router.put('/companies/:id/status', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'
        await db.query('UPDATE companies SET status = $1 WHERE company_id = $2', [status, req.params.id]);
        res.json({ message: `Company status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Reports: Company-wise, Branch-wise, Total placed
router.get('/reports', verifyToken, verifyRole(['admin']), async (req, res) => {
    try {
        const totalPlaced = await db.query("SELECT COUNT(DISTINCT enrollment_no) as count FROM applications WHERE status = 'shortlisted'");
        const companyWise = await db.query(`
            SELECT c.name as company, COUNT(a.enrollment_no) as placed
            FROM companies c LEFT JOIN applications a ON c.company_id = a.company_id AND a.status = 'shortlisted'
            GROUP BY c.company_id
        `);
        const branchWise = await db.query(`
            SELECT s.branch, COUNT(a.enrollment_no) as placed
            FROM students s JOIN applications a ON s.enrollment_no = a.enrollment_no
            WHERE a.status = 'shortlisted'
            GROUP BY s.branch
        `);
        res.json({
            totalPlaced: totalPlaced.rows[0].count,
            companyWise: companyWise.rows,
            branchWise: branchWise.rows
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
