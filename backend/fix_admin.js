const db = require('./db');
const bcrypt = require('bcryptjs');

async function fix() {
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Password1!', salt);
        await db.query(`
            UPDATE users SET password = $1 
            WHERE enrollment_no = 'admin'
        `, [hashedPassword]);
        console.log('Admin password updated successfully to Password1!');
    } catch (e) {
        console.error('Error:', e);
    } finally {
        process.exit();
    }
}
fix();
