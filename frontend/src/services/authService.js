import API from './api';

/**
 * Authentication Service API Calls
 */
export const authService = {
  /**
   * Register new user account
   */
  register: async (name, email, password) => {
    const response = await API.post('/auth/register', { name, email, password });
    return response.data;
  },

  /**
   * Log in user with email & password credentials
   */
  login: async (email, password) => {
    const response = await API.post('/auth/login', { email, password });
    return response.data;
  },

  /**
   * Fetch currently authenticated user profile
   */
  getMe: async () => {
    const response = await API.get('/auth/me');
    return response.data;
  },

  /**
   * Update authenticated user profile details
   */
  updateProfile: async (profileData) => {
    const response = await API.put('/auth/profile', profileData);
    return response.data;
  },

  /**
   * Log out user session
   */
  logout: async () => {
    try {
      const response = await API.post('/auth/logout');
      return response.data;
    } catch (error) {
      // Ignore network error on logout
      return { success: true };
    }
  },
};
