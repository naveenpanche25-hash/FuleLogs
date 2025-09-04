
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { staffData, Staff } from '@/lib/data';

type UserRole = 'Admin' | 'Staff';

type User = {
  name: string;
  role: UserRole;
  email: string;
  phone: string;
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, you'd verify a token with a backend
    try {
      const storedUser = localStorage.getItem('fuellog_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      // If parsing fails, clear the corrupted item
      localStorage.removeItem('fuellog_user');
    }
    setLoading(false);
  }, []);

  const login = (user: User) => {
    // In a real app, you'd get the user object from your auth provider
    setUser(user);
    localStorage.setItem('fuellog_user', JSON.stringify(user));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fuellog_user');
    window.location.href = '/login'; // Redirect to login page
  };

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
