import { useState } from 'react';
import api from '../../services/api';

const ManageStaff = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/staff', { username, password });
            setMessage('TNP Staff account created successfully!');
            setUsername(''); setPassword('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create account');
        }
    };

    const handleDelete = async () => {
        if (!username) {
            setError('Please enter a username to delete');
            return;
        }
        try {
            await api.delete(`/admin/staff/${username}`);
            setMessage('TNP Staff account deleted!');
            setUsername(''); setPassword('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete account');
        }
    };

    return (
        <div className="card">
            <h2>Manage TNP Staff</h2>
            <form onSubmit={handleCreate} className="profile-form">
                <div className="form-group row">
                    <label>Staff Username / ID:</label>
                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                <div className="form-group row">
                    <label>Staff Password:</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {message && <p className="success-text">{message}</p>}
                {error && <p className="error-text">{error}</p>}
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" className="btn-primary">Create Staff</button>
                    <button type="button" onClick={handleDelete} className="btn-primary" style={{background: 'var(--danger)'}}>Delete Staff</button>
                </div>
            </form>
        </div>
    );
};

export default ManageStaff;
