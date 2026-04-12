const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, verifyRole } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const uploadCsv = multer({ dest: 'uploads/csv/' });

const isValidEnrollment = (id) => {
    const btechRegex = /^\d{4}[A-Za-z]{2}\d{6}$/;
    const mtechRegex = /^\d{4}[A-Za-z]{2}\d{2}[A-Za-z]{2}\d{2}$/;
    return btechRegex.test(id) || mtechRegex.test(id);
};

// Single Student Registration
router.post('/students', verifyToken, verifyRole(['tnp', 'admin']), async (req, res) => {
    try {
        const { enrollment_no } = req.body;
        
        if (!isValidEnrollment(enrollment_no)) {
            return res.status(400).json({ error: 'Invalid enrollment number format' });
        }
        
        // Random 8-char password or default (e.g., student123)
        const rawPassword = 'Password1!';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(rawPassword, salt);

        await db.query(
            'INSERT INTO users (enrollment_no, password, role) VALUES ($1, $2, $3)',
            [enrollment_no, hashedPassword, 'student']
        );

        res.json({ message: 'Student registered successfully', defaultPassword: rawPassword });
    } catch (err) {
        if (err.code === '23505') {
            res.status(400).json({ error: 'Enrollment number already exists' });
        } else {
            res.status(500).json({ error: 'Server error' });
        }
    }
});

// Bulk Registration
router.post('/students/bulk', verifyToken, verifyRole(['tnp', 'admin']), uploadCsv.single('file'), async (req, res) => {
    try {
        const results = [];
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('Password1!', salt);
                let added = 0;
                let ignored = 0;

                for (let row of results) {
                    const enroll = row.enrollment_no || row.EnrollmentNo || row['Enrollment No'];
                    if (!enroll || !isValidEnrollment(enroll)) {
                        ignored++;
                        continue;
                    }
                    
                    try {
                        await db.query(
                            'INSERT INTO users (enrollment_no, password, role) VALUES ($1, $2, $3)',
                            [enroll, hashedPassword, 'student']
                        );
                        added++;
                    } catch (e) {
                        ignored++;
                    }
                }
                
                fs.unlinkSync(req.file.path); // cleanup
                res.json({ message: 'Bulk upload completed', added, ignored });
            });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Add Company
router.post('/company', verifyToken, verifyRole(['tnp']), async (req, res) => {
    try {
        const { name, role, package, eligibility, deadline } = req.body;
        const result = await db.query(
            'INSERT INTO companies (name, role, package, eligibility, deadline, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [name, role, package, eligibility, deadline, 'approved']
        );
        const company = result.rows[0];

        // Auto-notify all students about the new job
        const title = `New Job Opportunity: ${name}`;
        const message = `A new job for the role of ${role} has been posted. Package: ${package} LPA. Deadline: ${new Date(deadline).toLocaleDateString()}.`;
        
        const notifResult = await db.query(
            'INSERT INTO notifications (title, message, created_by) VALUES ($1, $2, $3) RETURNING notification_id',
            [title, message, req.user.id]
        );
        const notifId = notifResult.rows[0].notification_id;

        const users = await db.query("SELECT id FROM users WHERE role = 'student'");
        for (let u of users.rows) {
            await db.query('INSERT INTO user_notifications (notification_id, user_id) VALUES ($1, $2)', [notifId, u.id]);
            if (req.io) {
                req.io.to(u.id.toString()).emit('new_notification', { title, message });
            }
        }

        res.json(company);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// View Shortlisted Students
router.get('/shortlisted', verifyToken, verifyRole(['tnp', 'admin']), async (req, res) => {
    try {
        const { company_id, role, stage } = req.query;
        let queryStr = `
            SELECT s.name, s.enrollment_no, a.status, a.stage, c.name as company_name 
            FROM applications a 
            JOIN students s ON a.enrollment_no = s.enrollment_no
            JOIN companies c ON a.company_id = c.company_id
            WHERE 1=1
        `;
        const params = [];
        
        if (company_id) { params.push(company_id); queryStr += ` AND c.company_id = $${params.length}`; }
        // Filter by role/stage if provided
        if (role) { params.push(role); queryStr += ` AND c.role = $${params.length}`; }
        if (stage) { params.push(stage); queryStr += ` AND a.stage = $${params.length}`; }

        const result = await db.query(queryStr, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Update Recruitment Stage Status
router.put('/application/:id', verifyToken, verifyRole(['tnp']), async (req, res) => {
    try {
        const { status, stage } = req.body; // status: applied, shortlisted, rejected | stage: written, technical, hr
        await db.query(
            'UPDATE applications SET status = $1, stage = $2 WHERE application_id = $3',
            [status, stage, req.params.id]
        );
        res.json({ message: 'Application updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Send Notification
router.post('/notify', verifyToken, verifyRole(['tnp', 'admin']), async (req, res) => {
    try {
        const { title, message, recipientType, filterId } = req.body; 
        // recipientType can be 'all', 'branch', 'shortlisted'
        
        const notifResult = await db.query(
            'INSERT INTO notifications (title, message, created_by) VALUES ($1, $2, $3) RETURNING notification_id',
            [title, message, req.user.id]
        );
        const notifId = notifResult.rows[0].notification_id;

        let userIds = [];
        if (recipientType === 'all') {
            const users = await db.query("SELECT id FROM users WHERE role = 'student'");
            userIds = users.rows.map(u => u.id);
        } else if (recipientType === 'branch') {
            const users = await db.query(
                "SELECT u.id FROM users u JOIN students s ON u.enrollment_no = s.enrollment_no WHERE s.branch = $1", 
                [filterId]
            );
            userIds = users.rows.map(u => u.id);
        } else if (recipientType === 'shortlisted') {
            const users = await db.query(
                "SELECT u.id FROM users u JOIN applications a ON u.enrollment_no = a.enrollment_no WHERE a.company_id = $1 AND a.status = 'shortlisted'",
                [filterId]
            );
            userIds = users.rows.map(u => u.id);
        }

        // Insert user_notifications
        for (let uId of userIds) {
            await db.query('INSERT INTO user_notifications (notification_id, user_id) VALUES ($1, $2)', [notifId, uId]);
            // Realtime socket emit
            if (req.io) {
                req.io.to(uId.toString()).emit('new_notification', { title, message });
            }
        }

        res.json({ message: 'Notification sent successfully', reached: userIds.length });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
