import { useState, useEffect } from 'react';
import api from '../../services/api';

const Shortlisted = () => {
    const [students, setStudents] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [filter, setFilter] = useState({ company_id: '', role: '', stage: '' });

    useEffect(() => {
        // Fetch all approved companies to populate filter dropdown
        api.get('/student/jobs').then(res => setCompanies(res.data));
        fetchShortlisted();
    }, []);

    const fetchShortlisted = () => {
        const query = new URLSearchParams(filter).toString();
        api.get(`/tnp/shortlisted?${query}`).then(res => setStudents(res.data));
    };

    const updateStage = async (id, status, stage) => {
        try {
            await api.put(`/tnp/application/${id}`, { status, stage });
            fetchShortlisted();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="card">
            <h2>Shortlisted Students</h2>
            
            <div className="profile-form" style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                <select 
                    value={filter.company_id} 
                    onChange={e => setFilter({...filter, company_id: e.target.value})}
                    style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                >
                    <option value="">All Companies</option>
                    {companies.map(c => <option key={c.company_id} value={c.company_id}>{c.name}</option>)}
                </select>
                <select 
                    value={filter.stage} 
                    onChange={e => setFilter({...filter, stage: e.target.value})}
                    style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                >
                    <option value="">All Stages</option>
                    <option value="applied">Applied</option>
                    <option value="written">Written</option>
                    <option value="technical">Technical</option>
                    <option value="hr">HR</option>
                </select>
                <button onClick={fetchShortlisted} className="btn-primary" style={{ width: 'auto', marginTop: 0 }}>Filter</button>
            </div>

            <div className="table-responsive">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Enrollment No</th>
                            <th>Company</th>
                            <th>Status (Click to edit)</th>
                            <th>Stage (Click to edit)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(s => (
                            <tr key={s.enrollment_no + s.company_name}>
                                <td>{s.name}</td>
                                <td>{s.enrollment_no}</td>
                                <td>{s.company_name}</td>
                                <td>
                                    <select 
                                        value={s.status} 
                                        onChange={(e) => updateStage(s.application_id, e.target.value, s.stage)}
                                        className={`badge status-${s.status}`}
                                        style={{ border: 'none', cursor: 'pointer' }}
                                    >
                                        <option value="applied">Applied</option>
                                        <option value="shortlisted">Shortlisted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </td>
                                <td>
                                    <select 
                                        value={s.stage} 
                                        onChange={(e) => updateStage(s.application_id, s.status, e.target.value)}
                                        className={`badge stage-${s.stage}`}
                                        style={{ border: 'none', cursor: 'pointer' }}
                                    >
                                        <option value="applied">Applied</option>
                                        <option value="written">Written</option>
                                        <option value="technical">Technical</option>
                                        <option value="hr">HR</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {students.length === 0 && <p style={{marginTop: '15px'}}>No students found matching filters.</p>}
            </div>
        </div>
    );
};

export default Shortlisted;
