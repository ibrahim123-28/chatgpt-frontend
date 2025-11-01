// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [isGuest, setIsGuest] = useState(false); // <-- NEW GUEST STATE
  const [isLoading, setIsLoading] = useState(true); // <-- NEW LOADING STATE

  const apiClient = axios.create({
    baseURL: 'http://localhost:8001/api',
  });

  apiClient.interceptors.request.use(
    (config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  useEffect(() => {
    if (token) {
      setIsGuest(false);
      localStorage.setItem('token', token);
      
      apiClient.get('/user')
        .then(response => setUser(response.data))
        .catch(() => {
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        })
        .finally(() => setIsLoading(false)); // <-- Stop loading
    } else {
      localStorage.removeItem('token');
      setIsLoading(false); // Stop loading
    }
  }, [token]);

  const login = async (email, password) => {
    const response = await apiClient.post('/login', { email, password });
    setToken(response.data.access_token);
    setUser(response.data.user);
    setIsGuest(false);
  };

  const register = async (name, email, password, password_confirmation) => {
    const response = await apiClient.post('/register', { name, email, password, password_confirmation });
    setToken(response.data.access_token);
    setUser(response.data.user);
    setIsGuest(false);
  };

  const logout = async () => {
    if (user && token) { // Only call API if logged in
      try {
        await apiClient.post('/logout');
      } catch (e) {
        console.error("Logout failed", e);
      }
    }
    setUser(null);
    setToken(null);
    setIsGuest(false); // <-- Reset guest state
  };

  const loginAsGuest = () => {
    setUser(null);
    setToken(null);
    setIsGuest(true); // <-- SET GUEST
  };

  const value = {
    user,
    token,
    isGuest,
    isLoading, // <-- Expose loading state
    apiClient,
    login,
    register,
    logout,
    loginAsGuest, // <-- Expose new function
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children} {/* Don't render app until we know user status */}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};