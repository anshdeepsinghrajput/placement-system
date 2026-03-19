import { useState, useEffect } from 'react';
import api from '../../services/api';

const Reports = () => {
    const [reports, setReports] = useState({ totalPlaced: 0, companyWise: [], branchWise: [] });
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/admin/reports')
           .then(res => setReports(res.data))
           .catch(err => setError('Failed to load reports'));
    }, []);

    return (
        <div style={{ display: 'grid', gap: '20px' }}>
            <div className="card">
                <h2>Placement Reports Overview</h2>
                {error && <p className="error-text">{error}</p>}
                
                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '10px', marginBottom: '20px', display: 'inline-block' }}>
                    <h3 style={{ color: 'var(--primary)', fontSize: '2rem' }}>{reports.totalPlaced}</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Total Students Placed</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="card">
                    <h3>Company-wise Placement</h3>
                    <table className="data-table" style={{ marginTop: '15px' }}>
                        <thead>
                            <tr><th>Company</th><th>Placed Students</th></tr>
                        </thead>
                        <tbody>
                            {reports.companyWise.map(c => (
                                <tr key={c.company}>
                                    <td>{c.company}</td>
                                    <td>{c.placed}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="card">
                    <h3>Branch-wise Placement</h3>
                    <table className="data-table" style={{ marginTop: '15px' }}>
                        <thead>
                            <tr><th>Branch</th><th>Placed Students</th></tr>
                        </thead>
                        <tbody>
                            {reports.branchWise.map(b => (
                                <tr key={b.branch}>
                                    <td>{b.branch}</td>
                                    <td>{b.placed}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
