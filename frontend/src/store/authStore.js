import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    login: async (id, password, loginType) => {
        const res = await api.post('/auth/login', { id, password, loginType });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        set({ user: res.data.user, token: res.data.token });
        return res.data;
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ user: null, token: null });
        window.location.href = '/login';
    },
    updateUser: (data) => {
        const updated = { ...JSON.parse(localStorage.getItem('user')), ...data };
        localStorage.setItem('user', JSON.stringify(updated));
        set({ user: updated });
    }
}));
