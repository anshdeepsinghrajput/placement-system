CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    enrollment_no VARCHAR(50) UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'tnp', 'admin')),
    is_first_login BOOLEAN DEFAULT true,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'blocked'))
);

CREATE TABLE students (
    enrollment_no VARCHAR(50) PRIMARY KEY REFERENCES users(enrollment_no) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    branch VARCHAR(50) NOT NULL,
    cgpa DECIMAL(4,2) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    resume_url VARCHAR(255)
);

CREATE TABLE tnp_staff (
    staff_id SERIAL PRIMARY KEY,
    user_id INT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50),
    contact_number VARCHAR(20),
    email VARCHAR(100) UNIQUE
);

CREATE TABLE admins (
    admin_id SERIAL PRIMARY KEY,
    user_id INT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    contact_number VARCHAR(20),
    email VARCHAR(100) UNIQUE
);

CREATE TABLE companies (
    company_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    package DECIMAL(10,2) NOT NULL, -- Assuming package in LPA
    eligibility DECIMAL(4,2) NOT NULL, -- Minimum CGPA
    deadline TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    added_by INT REFERENCES tnp_staff(staff_id) ON DELETE SET NULL
);

CREATE TABLE applications (
    application_id SERIAL PRIMARY KEY,
    enrollment_no VARCHAR(50) REFERENCES students(enrollment_no) ON DELETE CASCADE,
    company_id INT REFERENCES companies(company_id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'rejected')),
    stage VARCHAR(20) DEFAULT 'applied' CHECK (stage IN ('applied', 'written', 'technical', 'hr')),
    reviewed_by INT REFERENCES tnp_staff(staff_id) ON DELETE SET NULL,
    UNIQUE(enrollment_no, company_id) -- Prevent duplicate applications
);

CREATE TABLE notifications (
    notification_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_notifications (
    id SERIAL PRIMARY KEY,
    notification_id INT REFERENCES notifications(notification_id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT false
);

-- Insert a default admin for initial login
-- enrollment: admin
-- password: (will need to be hashed, but let's assume we can create via script or insert directly)
-- For simplicity, we will create an admin user programmatically if none exists.
