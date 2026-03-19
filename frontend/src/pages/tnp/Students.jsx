import { useState } from 'react';
import api from '../../services/api';

const Students = () => {
    const [enrollment_no, setEnrollmentNo] = useState('');
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSingle = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        try {
            const res = await api.post('/tnp/students', { enrollment_no });
            setMessage(`Registered successfully. Default Password: ${res.data.defaultPassword}`);
            setEnrollmentNo('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to register student');
        }
    };

    const handleBulk = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await api.post('/tnp/students/bulk', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setMessage(`Bulk Upload Complete. Added: ${res.data.added}, Ignored/Duplicates: ${res.data.ignored}`);
            setFile(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload CSV');
        }
    };

    return (
        <div style={{ display: 'grid', gap: '20px' }}>
            <div className="card">
                <h2>Register Single Student</h2>
                <form onSubmit={handleSingle} className="profile-form">
                    <div className="form-group row">
                        <label>Enrollment Number:</label>
                        <input type="text" value={enrollment_no} onChange={e => setEnrollmentNo(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn-primary">Register Student</button>
                </form>
            </div>

            <div className="card">
                <h2>Bulk Registration (CSV)</h2>
                <p style={{marginBottom: '15px', color:'var(--text-muted)'}}>CSV must contain 'enrollment_no' header.</p>
                <form onSubmit={handleBulk} className="profile-form">
                    <div className="form-group row">
                        <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} required />
                    </div>
                    <button type="submit" className="btn-primary" style={{background: 'var(--success)'}}>Upload CSV</button>
                </form>
            </div>

            {message && <div className="card"><p className="success-text">{message}</p></div>}
            {error && <div className="card"><p className="error-text">{error}</p></div>}
        </div>
    );
};

export default Students;
