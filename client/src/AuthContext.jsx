import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('qm_token'));

  useEffect(() => {
    if (!localStorage.getItem('qm_token')) return;

    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem('qm_token'))
      .finally(() => setLoading(false));
  }, []);

  const save = (d) => {
    localStorage.setItem('qm_token', d.token);
    setUser(d.user);
  };

  // Email and password login
  const login = async (email, password) => {
    save(
      await api('/auth/login', {
        method: 'POST',
        body: { email, password }
      })
    );
  };

  // Register
  const register = async (form) => {
    save(
      await api('/auth/register', {
        method: 'POST',
        body: form
      })
    );
  };

  // Google login
  const googleLogin = async (idToken) => {
    save(
      await api('/auth/google', {
        method: 'POST',
        body: { idToken }
      })
    );
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('qm_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}