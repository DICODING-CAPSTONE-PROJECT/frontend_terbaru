import api from './api';

export interface EventPayload {
  title: string;
  date: string;
  description?: string;
  location?: string;
}

export const eventService = {
  getAll: async (params?: Record<string, string | number>) => {
    const { data } = await api.get('/events', { params });
    return data;
  },

  getById: async (id: string | number) => {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },

  create: async (payload: EventPayload) => {
    const { data } = await api.post('/events', payload);
    return data;
  },

  update: async (id: string | number, payload: Partial<EventPayload>) => {
    const { data } = await api.put(`/events/${id}`, payload);
    return data;
  },

  remove: async (id: string | number) => {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
};