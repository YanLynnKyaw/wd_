import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

type Profile = {
  id: number;
  email: string;
  username: string;
  full_name: string;
  address: string;
  role: 'user' | 'supplier' | 'admin';
  status: 'pending' | 'approved' | 'rejected';
  is_suspended: boolean;
  created_at: string;
};

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, username: string, address: string, role?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;

};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Token exists, user is logged in
      setUser({ token });
      // Profile data comes from login response, stored in localStorage
      const userData = localStorage.getItem('userData');
      if (userData) {
        setProfile(JSON.parse(userData));
      }
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, fullName: string, username: string, address: string, role = 'user') => {
    throw new Error('Public registration disabled. Contact admin or supplier.');
  };



  const signIn = async (email: string, password: string) => {
    const data = await api.login(email, password);
    setUser({ token: data.token });
    setProfile(data.user);
    localStorage.setItem('userData', JSON.stringify(data.user));
  };

  const signOut = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}