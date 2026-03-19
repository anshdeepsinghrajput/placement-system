import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import './Auth.css';

const ChangePassword = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const logout = useAuthStore(state => state.logout);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/auth/change-password', { currentPassword, newPassword });
            alert('Password changed successfully. Please log in again.');
            logout();
        } catch (err) {
            setError(err.response?.data?.error || 'Password update failed');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card glassmorphism">
                <h2>Initial Password Setup</h2>
                <p>For security reasons, please change your default password.</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Current Password</label>
                        <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>New Password</label>
                        <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                    </div>
                    <div className="password-rules">
                        <small>Must be 8+ chars: 1 uppercase, 1 lowercase, 1 number, 1 special character.</small>
                    </div>
                    {error && <p className="error-text">{error}</p>}
                    <button type="submit" className="btn-primary">Update Password</button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
