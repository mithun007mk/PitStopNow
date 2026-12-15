import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [mechanicProfile, setMechanicProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setMechanicProfile(data.mechanicProfile || null);
    } catch {
      setToken(null);
      setUser(null);
      setMechanicProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    setToken(data.token);
    setUser(data.user);
    await loadSession();
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: payload
    });
    setToken(data.token);
    setUser(data.user);
    await loadSession();
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setMechanicProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, mechanicProfile, loading, login, register, logout, refreshSession: loadSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
