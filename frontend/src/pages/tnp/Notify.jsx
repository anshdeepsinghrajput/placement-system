import { useState } from 'react';
import api from '../../services/api';

const Notify = () => {
    const [notification, setNotification] = useState({ title: '', message: '', recipientType: 'all', filterId: '' });
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/tnp/notify', notification);
            setMessage(`Notification sent to ${res.data.reached} students!`);
            setNotification({ title: '', message: '', recipientType: 'all', filterId: '' });
        } catch (err) {
            setMessage('Failed to send notification');
        }
    };

    return (
        <div className="card">
            <h2>Send Notifications</h2>
            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group row">
                    <label>Title:</label>
                    <input type="text" value={notification.title} onChange={e => setNotification({...notification, title: e.target.value})} required />
                </div>
                <div className="form-group row">
                    <label>Message:</label>
                    <textarea 
                        value={notification.message} 
                        onChange={e => setNotification({...notification, message: e.target.value})} 
                        required 
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', minHeight: '100px', fontFamily: 'inherit' }}
                    />
                </div>
                <div className="form-group row">
                    <label>Recipient Group:</label>
                    <select 
                        value={notification.recipientType} 
                        onChange={e => setNotification({...notification, recipientType: e.target.value})}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                    >
                        <option value="all">All Students</option>
                        <option value="branch">Specific Branch</option>
                        <option value="shortlisted">Shortlisted for Specific Company</option>
                    </select>
                </div>
                
                {notification.recipientType === 'branch' && (
                    <div className="form-group row">
                        <label>Enter Branch Name (e.g. CSE):</label>
                        <input type="text" value={notification.filterId} onChange={e => setNotification({...notification, filterId: e.target.value})} required />
                    </div>
                )}
                
                {notification.recipientType === 'shortlisted' && (
                    <div className="form-group row">
                        <label>Enter Company ID:</label>
                        <input type="number" value={notification.filterId} onChange={e => setNotification({...notification, filterId: e.target.value})} required />
                    </div>
                )}

                {message && <p className="success-text">{message}</p>}
                <button type="submit" className="btn-primary">Send Notification</button>
            </form>
        </div>
    );
};

export default Notify;
