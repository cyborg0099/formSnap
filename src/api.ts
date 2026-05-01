import { FormConfig, Submission } from './types';

const API_BASE = '/api';

export const api = {
  // Auth
  login: async (credentials: any) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  // Forms
  getForms: async (): Promise<FormConfig[]> => {
    const res = await fetch(`${API_BASE}/forms`);
    return res.json();
  },

  getForm: async (id: string): Promise<FormConfig> => {
    const res = await fetch(`${API_BASE}/forms/${id}`);
    return res.json();
  },

  createForm: async (data: Partial<FormConfig>): Promise<FormConfig> => {
    const res = await fetch(`${API_BASE}/forms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateForm: async (id: string, data: Partial<FormConfig>): Promise<FormConfig> => {
    const res = await fetch(`${API_BASE}/forms/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deleteForm: async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/forms/${id}`, { method: 'DELETE' });
  },

  // Submissions
  getSubmissions: async (formId: string): Promise<Submission[]> => {
    const res = await fetch(`${API_BASE}/submissions/${formId}`);
    return res.json();
  },

  submitResponse: async (formId: string, data: any): Promise<void> => {
    await fetch(`${API_BASE}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formId, data }),
    });
  },

  // Public
  getPublicConfig: async (id: string): Promise<FormConfig> => {
    const res = await fetch(`${API_BASE}/public/forms/${id}`);
    if (!res.ok) throw new Error('Form not found');
    return res.json();
  }
};
