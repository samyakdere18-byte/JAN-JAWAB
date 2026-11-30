import { createContext, useContext, useState } from 'react';
import { api, setToken } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('bs_user') || 'null'));

  const saveSession = r => {
    setToken(r.token);
    sessionStorage.setItem('bs_user', JSON.stringify(r.user));
    setUser(r.user);
  };

  const login = async role => {
    const r = await api('/auth/demo', { method:'POST', body:{ role } });
    saveSession(r);
  };

  const accountLogin = async credentials => {
    const r = await api('/auth/login', { method:'POST', body:credentials });
    saveSession(r);
  };

  const register = async account => {
    const r = await api('/auth/register', { method:'POST', body:account });
    saveSession(r);
  };

  const logout = () => {
    setToken(null);
    sessionStorage.removeItem('bs_user');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, accountLogin, register, logout }}>{children}</Ctx.Provider>;
}
