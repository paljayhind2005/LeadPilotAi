const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('leadpilot_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('leadpilot_token', token);
}

export function removeAuthToken() {
  localStorage.removeItem('leadpilot_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(errorData.error || `HTTP error ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Auth
  login: (credentials: { email: string; password?: string }) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),
  register: (userData: any) =>
    request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),
  getMe: () => request<{ user: any }>('/auth/me'),
  updateProfile: (profile: any) =>
    request<{ user: any; message: string }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profile)
    }),
  updatePassword: (passwordData: any) =>
    request<{ message: string }>('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    }),

  // Leads
  getLeads: (params: Record<string, any> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        query.append(k, String(v));
      }
    });
    return request<{ leads: any[]; total: number; page: number; totalPages: number }>(`/leads?${query.toString()}`);
  },
  getLead: (id: string) => request<any>(`/leads/${id}`),
  createLead: (lead: any) =>
    request<any>('/leads', {
      method: 'POST',
      body: JSON.stringify(lead)
    }),
  updateLead: (id: string, updates: any) =>
    request<any>(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteLead: (id: string) =>
    request<{ success: boolean }>(`/leads/${id}`, {
      method: 'DELETE'
    }),
  bulkAction: (data: { action: string; leadIds: string[]; [key: string]: any }) =>
    request<any>('/leads/bulk-action', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  importLeads: (leads: any[]) =>
    request<{ success: boolean; summary: any }>('/leads/import', {
      method: 'POST',
      body: JSON.stringify({ leads })
    }),

  // Companies
  getCompanies: (search?: string) =>
    request<any[]>(`/companies${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getCompany: (id: string) => request<any>(`/companies/${id}`),
  createCompany: (company: any) =>
    request<any>('/companies', {
      method: 'POST',
      body: JSON.stringify(company)
    }),

  // Pipeline
  getPipeline: () => request<any[]>('/pipeline'),
  movePipelineStage: (leadId: string, targetStatus: string) =>
    request<any>('/pipeline/move', {
      method: 'PUT',
      body: JSON.stringify({ leadId, targetStatus })
    }),

  // Follow-ups
  getFollowUps: () => request<any[]>('/followups'),
  createFollowUp: (followUp: any) =>
    request<any>('/followups', {
      method: 'POST',
      body: JSON.stringify(followUp)
    }),
  updateFollowUp: (id: string, updates: any) =>
    request<any>(`/followups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteFollowUp: (id: string) =>
    request<{ success: boolean }>(`/followups/${id}`, {
      method: 'DELETE'
    }),

  // Tasks
  getTasks: () => request<any[]>('/tasks'),
  createTask: (task: any) =>
    request<any>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task)
    }),
  updateTask: (id: string, updates: any) =>
    request<any>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteTask: (id: string) =>
    request<{ success: boolean }>(`/tasks/${id}`, {
      method: 'DELETE'
    }),

  // Communications
  getCommunications: () => request<any[]>('/communications'),
  sendCommunication: (commData: any) =>
    request<any>('/communications', {
      method: 'POST',
      body: JSON.stringify(commData)
    }),

  // Analytics
  getDashboardAnalytics: () => request<any>('/analytics/dashboard'),

  // AI
  scoreLead: (leadData: any) =>
    request<any>('/ai/score-lead', {
      method: 'POST',
      body: JSON.stringify(leadData)
    }),
  generateMessage: (params: any) =>
    request<{ subject?: string; content: string; callToAction: string }>('/ai/generate-message', {
      method: 'POST',
      body: JSON.stringify(params)
    }),
  getAIInsights: () => request<any[]>('/ai/insights'),
  askAIAssistant: (params: { question: string; userRole?: string; userName?: string }) =>
    request<{ reply: string; suggestedPrompts: string[]; relatedLeadIds?: string[] }>('/ai/assistant', {
      method: 'POST',
      body: JSON.stringify(params)
    }),

  // Notifications
  getNotifications: () => request<any[]>('/notifications'),
  markAllNotificationsRead: () =>
    request<{ success: boolean }>('/notifications/read-all', {
      method: 'PUT'
    }),
  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, {
      method: 'PUT'
    }),

  // Admin & Settings
  getUsers: () => request<any[]>('/admin/users'),
  createUser: (userData: any) =>
    request<any>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),
  getAuditLogs: () => request<any[]>('/admin/audit-logs'),
  getSettings: () => request<any>('/admin/settings'),
  updateSettings: (settings: any) =>
    request<any>('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    }),
  resetDemoDatabase: () =>
    request<{ success: boolean; message: string }>('/seed/reset', {
      method: 'POST'
    }),
  clearDatabase: () =>
    request<{ success: boolean; message: string }>('/seed/clear', {
      method: 'POST'
    })
};
