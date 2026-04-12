const db = require('./db');
db.query("SELECT id, enrollment_no, role, status, is_first_login FROM users WHERE enrollment_no='admin'")
  .then(res => { console.log(res.rows); process.exit(); })
  .catch(err => { console.error(err); process.exit(1); });
