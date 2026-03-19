import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const Sidebar = ({ routes, basePath }) => {
    const location = useLocation();
    const logout = useAuthStore(state => state.logout);

    return (
        <div className="sidebar">
            <h2 className="sidebar-title">Dashboard</h2>
            <nav className="sidebar-nav">
                {routes.map(r => (
                    <Link 
                        key={r.path} 
                        to={`${basePath}${r.path}`}
                        className={`sidebar-link ${location.pathname === `${basePath}${r.path}` ? 'active' : ''}`}
                    >
                        {r.name}
                    </Link>
                ))}
            </nav>
            <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
    );
};

export default Sidebar;
