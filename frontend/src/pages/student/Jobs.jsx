import { useState, useEffect } from 'react';
import api from '../../services/api';

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [jobsRes, appsRes, profileRes] = await Promise.all([
                    api.get('/student/jobs'),
                    api.get('/student/applications'),
                    api.get('/student/profile')
                ]);
                setJobs(jobsRes.data);
                const appliedIds = appsRes.data.map(app => app.company_id);
                setAppliedJobs(appliedIds);
                setProfile(profileRes.data);
            } catch (err) {
                setError('Failed to load jobs');
            }
        };
        fetchData();
    }, []);

    const apply = async (company_id) => {
        setError(''); setSuccess('');
        try {
            await api.post('/student/apply', { company_id });
            setSuccess('Applied successfully!');
            setAppliedJobs(prev => [...prev, company_id]);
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
                {jobs.map(job => {
                    const hasApplied = appliedJobs.includes(job.company_id);
                    const isEligible = (profile?.cgpa || 0) >= job.eligibility;
                    
                    let btnText = 'Apply Now';
                    let btnStyle = {};
                    let isDisabled = false;

                    if (hasApplied) {
                        btnText = 'Applied';
                        isDisabled = true;
                        btnStyle = { background: '#94a3b8', cursor: 'not-allowed' };
                    } else if (!isEligible) {
                        btnText = 'Not Eligible';
                        isDisabled = true;
                        btnStyle = { background: '#ef4444', cursor: 'not-allowed' };
                    }

                    return (
                        <div key={job.company_id} className="job-card">
                            <h3>{job.name}</h3>
                            <p><strong>Role:</strong> {job.role}</p>
                            <p><strong>Package:</strong> {job.package} LPA</p>
                            <p><strong>Eligibility:</strong> {job.eligibility} CGPA</p>
                            <p><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</p>
                            <button 
                                onClick={() => apply(job.company_id)} 
                                className="btn-primary"
                                disabled={isDisabled}
                                style={btnStyle}
                            >
                                {btnText}
                            </button>
                        </div>
                    );
                })}
                {jobs.length === 0 && <p>No active jobs available right now.</p>}
            </div>
        </div>
    );
};

export default Jobs;
