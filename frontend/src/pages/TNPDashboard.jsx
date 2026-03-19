import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Students from './tnp/Students';
import AddCompany from './tnp/AddCompany';
import Shortlisted from './tnp/Shortlisted';
import Notify from './tnp/Notify';
import '../pages/Dashboard.css';

const TNPDashboard = () => {
    const routes = [
        { path: '/', name: 'Manage Students' },
        { path: '/company', name: 'Post Job (Company)' },
        { path: '/shortlisted', name: 'Shortlisted Students' },
        { path: '/notify', name: 'Send Notifications' },
    ];

    return (
        <div className="dashboard-layout">
            <Sidebar routes={routes} basePath="/tnp" />
            <div className="dashboard-content">
                <Routes>
                    <Route path="/" element={<Students />} />
                    <Route path="/company" element={<AddCompany />} />
                    <Route path="/shortlisted" element={<Shortlisted />} />
                    <Route path="/notify" element={<Notify />} />
                    <Route path="*" element={<Navigate to="/tnp" replace />} />
                </Routes>
            </div>
        </div>
    );
};

export default TNPDashboard;
