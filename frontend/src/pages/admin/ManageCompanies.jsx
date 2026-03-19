import { useState, useEffect } from 'react';
import api from '../../services/api';

const ManageCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [error, setError] = useState('');

    const fetchCompanies = () => {
        api.get('/admin/companies').then(res => setCompanies(res.data)).catch(err => setError('Failed to load companies'));
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/admin/companies/${id}/status`, { status });
            fetchCompanies();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    return (
        <div className="card">
            <h2>Manage Companies</h2>
            <p style={{marginBottom: '20px'}}>Approve or reject job postings submitted by TNP Staff.</p>
            {error && <p className="error-text">{error}</p>}
            
            <div className="table-responsive">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Company</th>
                            <th>Role</th>
                            <th>Deadline</th>
                            <th>Status (Click to change)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.map(c => (
                            <tr key={c.company_id}>
                                <td>{c.company_id}</td>
                                <td>{c.name}</td>
                                <td>{c.role}</td>
                                <td>{new Date(c.deadline).toLocaleDateString()}</td>
                                <td>
                                    <select 
                                        value={c.status} 
                                        onChange={(e) => updateStatus(c.company_id, e.target.value)}
                                        className={`badge status-${c.status === 'pending' ? 'applied' : (c.status === 'approved' ? 'shortlisted' : 'rejected')}`}
                                        style={{ border: 'none', cursor: 'pointer', outline: 'none' }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageCompanies;
