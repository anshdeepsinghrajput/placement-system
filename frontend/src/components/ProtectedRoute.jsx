import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const ProtectedRoute = ({ allowedRoles = [] }) => {
    const user = useAuthStore(state => state.user);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.is_first_login && window.location.pathname !== '/change-password') {
        return <Navigate to="/change-password" replace />;
    }

    if (!user.is_first_login && window.location.pathname === '/change-password') {
        return <Navigate to="/" replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
