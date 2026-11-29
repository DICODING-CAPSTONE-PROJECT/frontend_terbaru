import api from './api';

export interface ChatPayload {
  session_id?: string;
  message: string;
  top_k?: number;
}

export const aiService = {
  sendMessage: async (payload: ChatPayload) => {
    const { data } = await api.post('/ai/chat', payload);
    return data;
  },

  getSessionHistory: async (sessionId: string) => {
    const { data } = await api.get(`/ai/sessions/${sessionId}`);
    return data;
  },

  resetSession: async (sessionId: string) => {
    const { data } = await api.delete(`/ai/sessions/${sessionId}`);
    return data;
  },

  checkHealth: async () => {
    const { data } = await api.get('/ai/health');
    return data;
  },
};