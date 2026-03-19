import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { io } from 'socket.io-client';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const user = useAuthStore(state => state.user);

    const fetchNotifications = () => {
        api.get('/student/notifications').then(res => setNotifications(res.data));
    };

    useEffect(() => {
        fetchNotifications();
        
        // Socket.io for Real-time Notifications
        const socket = io('http://localhost:5000');
        socket.on('connect', () => {
            socket.emit('join_user', user.id); // join subjective room by id
        });

        socket.on('new_notification', (data) => {
            fetchNotifications(); // reload to get ID and status
            // Show some browser or toast notification here in a real app
        });

        return () => socket.disconnect();
    }, [user.id]);

    const markAsRead = async (id) => {
        try {
            await api.post(`/student/notifications/read/${id}`);
            fetchNotifications();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="card">
            <h2>Notifications 
                {notifications.filter(n => !n.is_read).length > 0 && 
                    <span className="unread-badge">{notifications.filter(n => !n.is_read).length}</span>
                }
            </h2>
            <div className="notification-list">
                {notifications.map(n => (
                    <div key={n.id} className={`notification-card ${!n.is_read ? 'unread' : ''}`} onClick={() => !n.is_read && markAsRead(n.id)}>
                        <h4>{n.title}</h4>
                        <p>{n.message}</p>
                        <small>{new Date(n.created_at).toLocaleString()}</small>
                    </div>
                ))}
                {notifications.length === 0 && <p>You have no notifications.</p>}
            </div>
        </div>
    );
};

export default Notifications;
