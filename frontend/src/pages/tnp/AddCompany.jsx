import { useState } from 'react';
import api from '../../services/api';

const AddCompany = () => {
    const [company, setCompany] = useState({ name: '', role: '', package: '', eligibility: '', deadline: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        try {
            await api.post('/tnp/company', company);
            setMessage('Company Job Posted successfully! Waiting for Admin approval.');
            setCompany({ name: '', role: '', package: '', eligibility: '', deadline: '' });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to post job');
        }
    };

    return (
        <div className="card">
            <h2>Post Job / Add Company</h2>
            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group row">
                    <label>Company Name:</label>
                    <input type="text" value={company.name} onChange={e => setCompany({...company, name: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Job Role:</label>
                    <input type="text" value={company.role} onChange={e => setCompany({...company, role: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Package (LPA):</label>
                    <input type="number" step="0.01" value={company.package} onChange={e => setCompany({...company, package: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Eligibility (Min CGPA):</label>
                    <input type="number" step="0.01" value={company.eligibility} onChange={e => setCompany({...company, eligibility: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Application Deadline:</label>
                    <input type="datetime-local" value={company.deadline} onChange={e => setCompany({...company, deadline: e.target.value})} required />
                </div>
                {message && <p className="success-text">{message}</p>}
                {error && <p className="error-text">{error}</p>}
                <button type="submit" className="btn-primary">Post Job</button>
            </form>
        </div>
    );
};

export default AddCompany;
