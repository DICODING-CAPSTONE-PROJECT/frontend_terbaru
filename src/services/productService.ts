import api from './api';

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
}

export const authService = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post('/auth/login', payload);
    if (data?.data?.token) {
      localStorage.setItem('token', data.data.token);
    } else if (data?.token) {
      localStorage.setItem('token', data.token);
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getProfile: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};