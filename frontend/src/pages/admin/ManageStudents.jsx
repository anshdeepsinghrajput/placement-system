import { useState } from 'react';
import api from '../../services/api';

const ManageStudents = () => {
    const [enrollment_no, setEnrollmentNo] = useState('');
    const [status, setStatus] = useState('active');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        try {
            await api.put(`/admin/students/${enrollment_no}/status`, { status });
            setMessage(`Student ${enrollment_no} status updated to ${status}`);
            setEnrollmentNo('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update status');
        }
    };

    return (
        <div className="card">
            <h2>Manage Students</h2>
            <p style={{marginBottom: '20px', color:'var(--text-muted)'}}>Block or Unblock student accounts. Blocking removes them from ongoing placement drives.</p>
            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group row">
                    <label>Enrollment Number:</label>
                    <input type="text" value={enrollment_no} onChange={e => setEnrollmentNo(e.target.value)} required />
                </div>
                <div className="form-group row">
                    <label>Set Status:</label>
                    <select 
                        value={status} 
                        onChange={e => setStatus(e.target.value)}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                    >
                        <option value="active">Active (Unblocked)</option>
                        <option value="blocked">Blocked</option>
                    </select>
                </div>
                {message && <p className="success-text">{message}</p>}
                {error && <p className="error-text">{error}</p>}
                <button type="submit" className="btn-primary" style={status === 'blocked' ? {background: 'var(--danger)'} : {}}>Update Status</button>
            </form>
        </div>
    );
};

export default ManageStudents;
