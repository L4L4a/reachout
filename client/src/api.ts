import axios from 'axios';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

const api = axios.create({ baseURL: SERVER_URL });

// attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function register(email: string, password: string, name: string) {
  const res = await api.post('/auth/register', { email, password, name });
  return res.data;
}

export async function login(email: string, password: string) {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
}

export async function getMe() {
  const res = await api.get('/auth/me');
  return res.data;
}

export async function generate(data: {
  jobDescription: string;
  resumeSummary: string;
  companyName: string;
  roleName: string;
  recruiterName?: string;
}) {
  const res = await api.post('/generate', data);
  return res.data;
}