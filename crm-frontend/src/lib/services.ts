import api from './api';

// ── AUTH ──────────────────────────────────────────────
export const authService = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) =>
    api.post('/auth/register', data),
};

// ── DASHBOARD ─────────────────────────────────────────
export const dashboardService = {
  get: () => api.get('/dashboard'),
};

// ── ACCOUNTS ──────────────────────────────────────────
export const accountService = {
  getAll: () => api.get('/accounts'),
  getById: (id: number) => api.get(`/accounts/${id}`),
  create: (data: any) => api.post('/accounts', data),
  update: (id: number, data: any) => api.put(`/accounts/${id}`, data),
  delete: (id: number) => api.delete(`/accounts/${id}`),
};

// ── CONTACTS ──────────────────────────────────────────
export const contactService = {
  getAll: () => api.get('/contacts'),
  getById: (id: number) => api.get(`/contacts/${id}`),
  create: (data: any) => api.post('/contacts', data),
  update: (id: number, data: any) => api.put(`/contacts/${id}`, data),
  delete: (id: number) => api.delete(`/contacts/${id}`),
};

// ── LEADS ─────────────────────────────────────────────
export const leadService = {
  getAll: () => api.get('/leads'),
  getById: (id: number) => api.get(`/leads/${id}`),
  create: (data: any) => api.post('/leads', data),
  update: (id: number, data: any) => api.put(`/leads/${id}`, data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/leads/${id}/status`, { status }),
};

// ── INTERACTIONS ──────────────────────────────────────
export const interactionService = {
  getAll: () => api.get('/interactions'),
  getByLead: (leadId: number) => api.get(`/interactions/lead/${leadId}`),
  create: (data: any) => api.post('/interactions', data),
};

// ── TASKS ─────────────────────────────────────────────
export const taskService = {
  getAll: () => api.get('/tasks'),
  getByLead: (leadId: number) => api.get(`/tasks/lead/${leadId}`),
  create: (data: any) => api.post('/tasks', data),
  complete: (id: number) => api.patch(`/tasks/${id}/complete`, {}),
};

// ── AI ────────────────────────────────────────────────
export const aiService = {
  generateEmail: (leadId: number) =>
    api.post(`/ai/leads/${leadId}/generate-email`, {}),
  summarize: (leadId: number) =>
    api.post(`/ai/leads/${leadId}/summarize`, {}),
  getPriority: (leadId: number) =>
    api.get(`/ai/leads/${leadId}/priority`),
};

// ── USERS ─────────────────────────────────────────────
export const userService = {
  getAll: () => api.get('/users'),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};