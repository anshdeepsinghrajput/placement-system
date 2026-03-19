import { useState, useEffect } from 'react';
import api from '../../services/api';

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        api.get('/student/jobs').then(res => setJobs(res.data)).catch(err => setError('Failed to load jobs'));
    }, []);

    const apply = async (company_id) => {
        setError(''); setSuccess('');
        try {
            await api.post('/student/apply', { company_id });
            setSuccess('Applied successfully!');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to apply');
        }
    };

    return (
        <div className="card">
            <h2>Active Jobs</h2>
            {error && <p className="error-text">{error}</p>}
            {success && <p className="success-text">{success}</p>}
            <div className="job-list">
                {jobs.map(job => (
                    <div key={job.company_id} className="job-card">
                        <h3>{job.name}</h3>
                        <p><strong>Role:</strong> {job.role}</p>
                        <p><strong>Package:</strong> {job.package} LPA</p>
                        <p><strong>Eligibility:</strong> {job.eligibility} CGPA</p>
                        <p><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</p>
                        <button onClick={() => apply(job.company_id)} className="btn-primary">Apply Now</button>
                    </div>
                ))}
                {jobs.length === 0 && <p>No active jobs available right now.</p>}
            </div>
        </div>
    );
};

export default Jobs;
