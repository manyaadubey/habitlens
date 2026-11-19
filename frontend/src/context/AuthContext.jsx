import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('habitlens_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('habitlens_token');
      if (storedToken) {
        try {
          const res = await authService.getMe();
          if (res.data && res.data.data) {
            setUser(res.data.data.user);
          }
        } catch (err) {
          localStorage.removeItem('habitlens_token');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    if (!res.data?.data?.token) {
      throw new Error(res.data?.message || 'Login failed');
    }
    const { token: receivedToken, user: receivedUser } = res.data.data;
    localStorage.setItem('habitlens_token', receivedToken);
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    if (!res.data?.data?.token) {
      throw new Error(res.data?.message || 'Registration failed');
    }
    const { token: receivedToken, user: receivedUser } = res.data.data;
    localStorage.setItem('habitlens_token', receivedToken);
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // Ignore network errors on logout
    }
    localStorage.removeItem('habitlens_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
