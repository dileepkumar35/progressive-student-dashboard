import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  // Helper to get storage keys based on role
  const getStorageKeys = (role) => ({
    token: `token_${role}`,
    user: `user_${role}`
  });

  const checkAuth = async () => {
    try {
      // Check for any existing session (student or mentor)
      const roles = ['student', 'mentor'];
      for (const role of roles) {
        const keys = getStorageKeys(role);
        const token = localStorage.getItem(keys.token);
        const savedUser = localStorage.getItem(keys.user);

        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
          return; // Use first found session
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      
      const { token, user: userData } = response.data;
      
      // Store with role-based keys for multi-session support
      const keys = getStorageKeys(userData.role);
      localStorage.setItem(keys.token, token);
      localStorage.setItem(keys.user, JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.message,
        errors: error.errors 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      
      const { token, user: newUser } = response.data;
      
      // Store with role-based keys
      const keys = getStorageKeys(newUser.role);
      localStorage.setItem(keys.token, token);
      localStorage.setItem(keys.user, JSON.stringify(newUser));
      
      setUser(newUser);
      setIsAuthenticated(true);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.message,
        errors: error.errors 
      };
    }
  };

  const logout = () => {
    if (user && user.role) {
      // Remove current role session
      const keys = getStorageKeys(user.role);
      localStorage.removeItem(keys.token);
      localStorage.removeItem(keys.user);
      
      // Check if there's another active session
      const otherRole = user.role === 'student' ? 'mentor' : 'student';
      const otherKeys = getStorageKeys(otherRole);
      const otherToken = localStorage.getItem(otherKeys.token);
      const otherUser = localStorage.getItem(otherKeys.user);
      
      if (otherToken && otherUser) {
        // Switch to the other session
        setUser(JSON.parse(otherUser));
        setIsAuthenticated(true);
        return; // Don't fully log out
      }
    }
    
    // No other sessions, fully log out
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
