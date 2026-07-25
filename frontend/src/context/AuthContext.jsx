import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('taskforge_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('taskforge_token') || null);
  const [loading, setLoading] = useState(true);

  // Validate active session token on mount
  useEffect(() => {
    const verifyUserSession = async () => {
      if (token) {
        try {
          const data = await authService.getMe();
          if (data.success) {
            setUser(data.user);
            localStorage.setItem('taskforge_user', JSON.stringify(data.user));
          }
        } catch (error) {
          console.error('Session validation failed:', error);
          logoutSilent();
        }
      }
      setLoading(false);
    };

    verifyUserSession();
  }, [token]);

  const logoutSilent = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('taskforge_token');
    localStorage.removeItem('taskforge_user');
  };

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      const { user: userData, token: userToken } = data;

      setToken(userToken);
      setUser(userData);
      localStorage.setItem('taskforge_token', userToken);
      localStorage.setItem('taskforge_user', JSON.stringify(userData));

      toast.success(`Welcome back, ${userData.name}!`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please verify credentials.';
      // Display toast for client error status (400, 401, 503)
      if (error.response) {
        toast.error(message);
      }
      return { success: false, error: message };
    }
  };

  const register = async (name, email, password) => {
    try {
      const data = await authService.register(name, email, password);
      const { user: userData, token: userToken } = data;

      setToken(userToken);
      setUser(userData);
      localStorage.setItem('taskforge_token', userToken);
      localStorage.setItem('taskforge_user', JSON.stringify(userData));

      toast.success(`Welcome to TaskForge, ${userData.name}!`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      if (error.response) {
        toast.error(message);
      }
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    await authService.logout();
    logoutSilent();
    toast.success('Logged out successfully.');
  };

  const updateProfile = async (profileData) => {
    try {
      const data = await authService.updateProfile(profileData);
      const { user: updatedUser, token: newToken } = data;

      if (newToken) {
        setToken(newToken);
        localStorage.setItem('taskforge_token', newToken);
      }

      setUser(updatedUser);
      localStorage.setItem('taskforge_user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile.';
      if (error.response) {
        toast.error(message);
      }
      return { success: false, error: message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
