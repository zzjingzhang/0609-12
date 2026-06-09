import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/register', data),
  login: (data: { username: string; password: string }) =>
    api.post('/login', data),
  me: () => api.get('/me'),
};

export const spotsAPI = {
  getAll: (params?: { category?: string; location?: string; keyword?: string }) =>
    api.get('/spots', { params }),
  getOne: (id: number) => api.get(`/spots/${id}`),
  create: (data: Partial<import('../types').Spot>) => api.post('/spots', data),
  update: (id: number, data: Partial<import('../types').Spot>) => api.put(`/spots/${id}`, data),
  delete: (id: number) => api.delete(`/spots/${id}`),
};

export const routesAPI = {
  getAll: (params?: { status?: string; user_id?: number }) =>
    api.get('/routes', { params }),
  getOne: (id: number) => api.get(`/routes/${id}`),
  create: (data: any) => api.post('/routes', data),
  update: (id: number, data: any) => api.put(`/routes/${id}`, data),
  delete: (id: number) => api.delete(`/routes/${id}`),
  toggleFavorite: (id: number) => api.post(`/routes/${id}/favorite`),
  getFavorites: () => api.get('/favorites'),
  share: (id: number) => api.post(`/routes/${id}/share`),
  getShared: (code: string) => api.get(`/share/${code}`),
};

export const commentsAPI = {
  getAll: (routeId: number) => api.get(`/routes/${routeId}/comments`),
  create: (routeId: number, content: string) =>
    api.post(`/routes/${routeId}/comments`, { content }),
  delete: (id: number) => api.delete(`/comments/${id}`),
};

export const adminAPI = {
  getPendingRoutes: () => api.get('/admin/routes/pending'),
  reviewRoute: (id: number, status: string) =>
    api.put(`/admin/routes/${id}/review`, { status }),
  getUsers: () => api.get('/admin/users'),
  updateUser: (id: number, data: { role?: string; email?: string }) =>
    api.put(`/admin/users/${id}`, data),
  deleteUser: (id: number) => api.delete(`/admin/users/${id}`),
};

export default api;
