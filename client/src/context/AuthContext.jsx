import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    setUser(null);
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then(setUser)
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const authenticate = async (path, body) => {
    const { user, token } = await api(path, { method: 'POST', body });
    sessionStorage.setItem('token', token);
    setUser(user);
    return user;
  };

  const value = {
    user,
    loading,
    setUser,
    logout,
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: (name, email, password) => authenticate('/auth/register', { name, email, password })
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
