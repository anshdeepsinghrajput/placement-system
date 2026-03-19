import { useState, useEffect } from 'react';
import api from '../../services/api';

const Applications = () => {
    const [applications, setApplications] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/student/applications').then(res => setApplications(res.data)).catch(err => setError('Failed to load applications'));
    }, []);

    return (
        <div className="card">
            <h2>My Applications</h2>
            {error && <p className="error-text">{error}</p>}
            <div className="table-responsive">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Company</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Selection Stage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map(app => (
                            <tr key={app.application_id}>
                                <td>{app.company_name}</td>
                                <td>{app.role}</td>
                                <td>
                                    <span className={`badge status-${app.status}`}>
                                        {app.status.toUpperCase()}
                                    </span>
                                </td>
                                <td>
                                    <span className={`badge stage-${app.stage}`}>
                                        {app.stage.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {applications.length === 0 && <p style={{marginTop: '15px'}}>You haven't applied to any jobs yet.</p>}
            </div>
        </div>
    );
};

export default Applications;
