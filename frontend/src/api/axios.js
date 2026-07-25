import axios from 'axios';
import toast from 'react-hot-toast';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Request interceptor to automatically attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskforge_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch 401 JWT expiration, network failures, and 500 server errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response || error.code === 'ERR_NETWORK') {
      toast.error('Network Error: Unable to connect to backend server.');
      return Promise.reject(error);
    }

    if (error.response.status === 401) {
      localStorage.removeItem('taskforge_token');
      localStorage.removeItem('taskforge_user');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login';
      }
    } else if (error.response.status >= 500) {
      toast.error('Server Error: An unexpected error occurred on the server.');
    }

    return Promise.reject(error);
  }
);

export default API;
