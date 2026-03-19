import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ManageStudents from './admin/ManageStudents';
import ManageStaff from './admin/ManageStaff';
import ManageCompanies from './admin/ManageCompanies';
import Reports from './admin/Reports';
import '../pages/Dashboard.css';

const AdminDashboard = () => {
    const routes = [
        { path: '/', name: 'Manage Students' },
        { path: '/staff', name: 'Manage TNP Staff' },
        { path: '/companies', name: 'Manage Companies' },
        { path: '/reports', name: 'Placement Reports' },
    ];

    return (
        <div className="dashboard-layout">
            <Sidebar routes={routes} basePath="/admin" />
            <div className="dashboard-content">
                <Routes>
                    <Route path="/" element={<ManageStudents />} />
                    <Route path="/staff" element={<ManageStaff />} />
                    <Route path="/companies" element={<ManageCompanies />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
            </div>
        </div>
    );
};

export default AdminDashboard;
