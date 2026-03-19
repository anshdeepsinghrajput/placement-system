import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import './Auth.css';

const Login = ({ type = 'student' }) => {
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const login = useAuthStore(state => state.login);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = await login(id, password, type);
            if (data.user.is_first_login) {
                navigate('/change-password');
            } else {
                navigate(`/${data.user.role}`); // route based on role ('/student', '/tnp', '/admin')
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card glassmorphism">
                <h2>{type === 'student' ? 'Student Login' : 'TNP & Admin Login'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>{type === 'student' ? 'Enrollment Number' : 'Username / Staff ID'}</label>
                        <input 
                            type="text" 
                            value={id} 
                            onChange={(e) => setId(e.target.value)} 
                            required 
                            placeholder={type === 'student' ? "e.g. 0801CS251017" : "Enter Username"}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            required 
                            placeholder="Enter password"
                        />
                    </div>
                    {error && <p className="error-text">{error}</p>}
                    <button type="submit" className="btn-primary" style={type !== 'student' ? { background: '#475569' } : {}}>
                        Sign In
                    </button>
                    <div style={{ marginTop: '20px' }}>
                        <button type="button" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>
                            Back to Home
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
