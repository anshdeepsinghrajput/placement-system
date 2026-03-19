import { Link } from 'react-router-dom';
import './Auth.css';

const Home = () => {
    return (
        <div className="auth-container" style={{ flexDirection: 'column' }}>
            <h1 style={{ color: 'var(--primary)', marginBottom: '40px', fontSize: '2.5rem', textAlign: 'center' }}>
                College Placement System
            </h1>
            <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
                
                <Link to="/login" style={{ textDecoration: 'none' }}>
                    <div className="auth-card glassmorphism" style={{ cursor: 'pointer', transition: 'transform 0.3s' }}>
                        <h2 style={{ marginBottom: '10px' }}>Student Portal</h2>
                        <p>Login for B.Tech & M.Tech Students</p>
                        <div className="btn-primary" style={{ marginTop: '20px' }}>Go to Student Login</div>
                    </div>
                </Link>

                <Link to="/tnp-login" style={{ textDecoration: 'none' }}>
                    <div className="auth-card glassmorphism" style={{ cursor: 'pointer', transition: 'transform 0.3s' }}>
                        <h2 style={{ marginBottom: '10px' }}>TNP & Admin Portal</h2>
                        <p>Login for placement coordinators and admins</p>
                        <div className="btn-primary" style={{ marginTop: '20px', background: '#475569' }}>Go to TNP Login</div>
                    </div>
                </Link>

            </div>
        </div>
    );
};

export default Home;
