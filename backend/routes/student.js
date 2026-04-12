const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, verifyRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Fetch Profile
router.get('/profile', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM students WHERE enrollment_no = $1', [req.user.enrollment_no]);
        res.json(result.rows[0] || {});
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Create / Update Profile with Resume Upload
router.post('/profile', verifyToken, verifyRole(['student']), upload.single('resume'), async (req, res) => {
    try {
        const { name, branch, cgpa, phone } = req.body;
        const enrollment_no = req.user.enrollment_no;
        const resumeUrl = req.file ? `/uploads/${req.file.filename}` : req.body.resume_url;

        const check = await db.query('SELECT * FROM students WHERE enrollment_no = $1', [enrollment_no]);
        
        if (check.rows.length > 0) {
            await db.query(
                'UPDATE students SET name=$1, branch=$2, cgpa=$3, phone=$4, resume_url=COALESCE($5, resume_url) WHERE enrollment_no=$6',
                [name, branch, cgpa, phone, resumeUrl, enrollment_no]
            );
        } else {
            await db.query(
                'INSERT INTO students (enrollment_no, name, branch, cgpa, phone, resume_url) VALUES ($1, $2, $3, $4, $5, $6)',
                [enrollment_no, name, branch, cgpa, phone, resumeUrl]
            );
        }

        res.json({ message: 'Profile updated successfully', resumeUrl });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// View Active Jobs
router.get('/jobs', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM companies WHERE status = $1 AND deadline > CURRENT_TIMESTAMP', ['approved']);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Apply for Job
router.post('/apply', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        const { company_id } = req.body;
        const enrollment_no = req.user.enrollment_no;

        // Check active status
        const userCheck = await db.query('SELECT status FROM users WHERE enrollment_no = $1', [enrollment_no]);
        if (userCheck.rows[0].status === 'blocked') {
            return res.status(403).json({ error: 'Blocked students cannot apply' });
        }

        // Check Profile & Resume
        const profile = await db.query('SELECT resume_url, cgpa FROM students WHERE enrollment_no = $1', [enrollment_no]);
        if (profile.rows.length === 0 || !profile.rows[0].resume_url) {
            return res.status(400).json({ error: 'Please complete your profile and upload a resume' });
        }

        // Check Job Status, Deadline and Eligibility
        const job = await db.query('SELECT eligibility, deadline, status FROM companies WHERE company_id = $1', [company_id]);
        if (job.rows.length === 0 || job.rows[0].status !== 'approved' || new Date(job.rows[0].deadline) < new Date()) {
            return res.status(400).json({ error: 'Job is not available or deadline passed' });
        }
        if (profile.rows[0].cgpa < job.rows[0].eligibility) {
            return res.status(400).json({ error: 'Eligibility criteria not met' });
        }

        // Apply
        await db.query(
            'INSERT INTO applications (enrollment_no, company_id) VALUES ($1, $2)',
            [enrollment_no, company_id]
        );

        res.json({ message: 'Applied successfully' });
    } catch (err) {
        if (err.code === '23505') { // unique violation code in postgres
            res.status(400).json({ error: 'Already applied for this job' });
        } else {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    }
});

// My Applications
router.get('/applications', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        const result = await db.query(
            `SELECT a.application_id, a.status, a.stage, c.name as company_name, c.role, a.company_id 
             FROM applications a JOIN companies c ON a.company_id = c.company_id 
             WHERE a.enrollment_no = $1`, [req.user.enrollment_no]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Notifications
router.get('/notifications', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        const result = await db.query(
            `SELECT un.id, un.is_read, n.title, n.message, n.created_at 
             FROM user_notifications un JOIN notifications n ON un.notification_id = n.notification_id 
             WHERE un.user_id = $1 ORDER BY n.created_at DESC`, [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Mark Notification as read
router.post('/notifications/read/:id', verifyToken, verifyRole(['student']), async (req, res) => {
    try {
        await db.query('UPDATE user_notifications SET is_read = true WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
        res.json({ message: 'Marked as read' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
