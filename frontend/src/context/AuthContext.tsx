import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (loginData: any) => Promise<void>;
  register: (registerData: any) => Promise<void>;
  logout: () => void;
  updateUser: (username: string, email: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const response = await API.get('/api/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (loginData: any) => {
    try {
      const response = await API.post('/api/auth/login', loginData);
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      
      // Fetch user profile immediately after logging in
      const userResponse = await API.get('/api/auth/me');
      setUser(userResponse.data);
    } catch (error) {
      throw error;
    }
  };

  const register = async (registerData: any) => {
    try {
      await API.post('/api/auth/register', registerData);
      // Auto login after successful registration
      await login({ username: registerData.username, password: registerData.password });
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (username: string, email: string) => {
    if (user) {
      setUser({ ...user, username, email });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
