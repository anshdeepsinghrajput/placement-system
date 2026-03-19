import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import '../Dashboard.css';

const Profile = () => {
    const user = useAuthStore(state => state.user);
    const [profile, setProfile] = useState({ name: '', branch: '', cgpa: '', phone: '' });
    const [resume, setResume] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        api.get('/student/profile').then(res => {
            if (res.data) {
                setProfile({
                    name: res.data.name || '',
                    branch: res.data.branch || '',
                    cgpa: res.data.cgpa || '',
                    phone: res.data.phone || ''
                });
            }
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(profile).forEach(key => formData.append(key, profile[key]));
        if (resume) formData.append('resume', resume);

        try {
            await api.post('/student/profile', formData, { 
                headers: { 'Content-Type': 'multipart/form-data' } 
            });
            setMessage('Profile updated successfully!');
        } catch (err) {
            setMessage('Error updating profile');
        }
    };

    return (
        <div className="card">
            <h2>My Profile</h2>
            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group row">
                    <label>Enrollment Number:</label>
                    <input type="text" value={user.enrollment_no} disabled />
                </div>
                <div className="form-group row">
                    <label>Full Name:</label>
                    <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Branch:</label>
                    <input type="text" value={profile.branch} onChange={e => setProfile({...profile, branch: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>CGPA:</label>
                    <input type="number" step="0.01" value={profile.cgpa} onChange={e => setProfile({...profile, cgpa: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Phone Number:</label>
                    <input type="tel" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Resume (PDF max 5MB):</label>
                    <input type="file" accept=".pdf" onChange={e => setResume(e.target.files[0])} />
                </div>
                {message && <p className="success-text">{message}</p>}
                <button type="submit" className="btn-primary">Save Profile</button>
            </form>
        </div>
    );
};

export default Profile;
