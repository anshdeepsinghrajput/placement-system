import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Profile from './student/Profile';
import Jobs from './student/Jobs';
import Applications from './student/Applications';
import Notifications from './student/Notifications';
import './Dashboard.css';

const StudentDashboard = () => {
    const routes = [
        { path: '/', name: 'Profile' },
        { path: '/jobs', name: 'Active Jobs' },
        { path: '/applications', name: 'My Applications' },
        { path: '/notifications', name: 'Notifications' },
    ];

    return (
        <div className="dashboard-layout">
            <Sidebar routes={routes} basePath="/student" />
            <div className="dashboard-content">
                <Routes>
                    <Route path="/" element={<Profile />} />
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/applications" element={<Applications />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="*" element={<Navigate to="/student" replace />} />
                </Routes>
            </div>
        </div>
    );
};

export default StudentDashboard;
