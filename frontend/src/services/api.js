import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * Centralized Axios HTTP API Client Instance
 */
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10s request timeout
});

/**
 * Request Interceptor: Inject JWT Auth Token from localStorage
 */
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

/**
 * Response Interceptor: Global handling for JWT Expiry (401), Network Errors, and 500 Server Errors
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Network Connection Failures (Backend Server Down / No Internet)
    if (!error.response || error.code === 'ERR_NETWORK') {
      toast.error('Network Error: Unable to connect to backend server. Please verify your connection.');
      return Promise.reject(error);
    }

    const status = error.response.status;

    // 2. JWT Token Expired or Unauthorized Access (401)
    if (status === 401) {
      localStorage.removeItem('taskforge_token');
      localStorage.removeItem('taskforge_user');

      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login';
      }
    }

    // 3. Server Error (500)
    if (status >= 500) {
      toast.error('Server Error: An unexpected error occurred. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default API;
