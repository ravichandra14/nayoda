import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const user = await api.auth.getMe();
          setCurrentUser(user);
        } catch (e) {
          console.error('Session restore failed:', e.message);
          localStorage.removeItem('token');
          localStorage.removeItem('nayoda_current_user');
        }
      }
      setIsLoading(false);
    };

    checkUserSession();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await api.auth.login(email, password);
      const user = data.user || data;
      setCurrentUser(user);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('nayoda_current_user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      return { success: false, message: error.message || 'Invalid email or password' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('nayoda_current_user');
  };

  const register = async (firstName, lastName, email, password, role) => {
    try {
      const name = `${firstName} ${lastName}`;
      const payload = {
        name,
        email,
        password,
        role,
        companyName: role === 'client' ? `${lastName} Consulting` : undefined,
        title: role === 'freelancer' ? 'Independent Professional' : undefined
      };
      
      const data = await api.auth.register(payload);
      const user = data.user || data;
      setCurrentUser(user);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('nayoda_current_user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  const googleLogin = async (googleUserData, role) => {
    try {
      const payload = {
        ...googleUserData,
        role: role || googleUserData.role
      };
      const data = await api.auth.googleLogin(payload);

      if (data.isNewUser) {
        return { success: true, isNewUser: true, pendingUser: data };
      }

      const user = data.user || data;
      setCurrentUser(user);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('nayoda_current_user', JSON.stringify(user));
      return { success: true, isNewUser: false, user };
    } catch (error) {
      return { success: false, message: error.message || 'Google authentication failed' };
    }
  };

  const refreshUser = async () => {
    try {
      const user = await api.auth.getMe();
      setCurrentUser(user);
      localStorage.setItem('nayoda_current_user', JSON.stringify(user));
    } catch (e) {
      console.error('Failed to refresh user:', e.message);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, login, logout, register, googleLogin, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
