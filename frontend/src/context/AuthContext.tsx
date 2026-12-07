'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string, role: User['role'], rememberMe?: boolean) => Promise<{ success: boolean; redirectPath?: string; message?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken =
          localStorage.getItem('rrm_auth_token') ||
          sessionStorage.getItem('rrm_auth_token');

        if (storedToken) {
          setToken(storedToken);
          const res = await api.get('/auth/me');
          if (res.data?.success && res.data.user) {
            setUser(res.data.user);
          } else {
            localStorage.removeItem('rrm_auth_token');
            localStorage.removeItem('rrm_auth_user');
            sessionStorage.removeItem('rrm_auth_token');
            sessionStorage.removeItem('rrm_auth_user');
            setToken(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        localStorage.removeItem('rrm_auth_token');
        localStorage.removeItem('rrm_auth_user');
        sessionStorage.removeItem('rrm_auth_token');
        sessionStorage.removeItem('rrm_auth_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (identifier: string, password: string, role: User['role'], rememberMe = true) => {
    try {
      const res = await api.post('/auth/login', { identifier, password, role, rememberMe });
      if (res.data.success && res.data.token) {
        const authToken = res.data.token;
        const authUser = res.data.user;

        if (rememberMe) {
          localStorage.setItem('rrm_auth_token', authToken);
          localStorage.setItem('rrm_auth_user', JSON.stringify(authUser));
          sessionStorage.removeItem('rrm_auth_token');
          sessionStorage.removeItem('rrm_auth_user');
        } else {
          sessionStorage.setItem('rrm_auth_token', authToken);
          sessionStorage.setItem('rrm_auth_user', JSON.stringify(authUser));
          localStorage.removeItem('rrm_auth_token');
          localStorage.removeItem('rrm_auth_user');
        }

        setToken(authToken);
        setUser(authUser);

        return {
          success: true,
          redirectPath: res.data.redirectPath || '/dashboard',
          message: res.data.message
        };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed. Please check your network connection and credentials.';
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout').catch(() => {});
      }
    } finally {
      localStorage.removeItem('rrm_auth_token');
      localStorage.removeItem('rrm_auth_user');
      sessionStorage.removeItem('rrm_auth_token');
      sessionStorage.removeItem('rrm_auth_user');
      setToken(null);
      setUser(null);
      router.push('/login');
    }
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data.user) {
        setUser(res.data.user);
        if (localStorage.getItem('rrm_auth_token')) {
          localStorage.setItem('rrm_auth_user', JSON.stringify(res.data.user));
        } else {
          sessionStorage.setItem('rrm_auth_user', JSON.stringify(res.data.user));
        }
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        refreshUser,
        isAuthenticated: !!token && !!user
      }}
    >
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
