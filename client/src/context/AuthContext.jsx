import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../api/portalApi.js';
import { setSessionLostHandler } from '../api/request.js';
import { tokenStorage } from '../api/tokenStorage.js';
import { useSessionSocket } from '../hooks/useSessionSocket.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenStorage.get);
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState(null);

  const applyToken = useCallback((nextToken) => {
    setToken(nextToken);
    setUser(null);
    setLoadError(null);
  }, []);

  const endSession = useCallback(
    (message, lostToken) => {
      // Another tab may have logged in again already. Its new token must stay.
      if (tokenStorage.get() !== lostToken) return;
      tokenStorage.clear();
      applyToken(null);
      setNotice(message);
    },
    [applyToken],
  );

  const loadUser = useCallback(async () => {
    setLoadError(null);
    try {
      setUser((await api.getMe()).data);
    } catch (error) {
      // A rejected token was already handled by endSession. For anything else (e.g. the
      // server is down) keep the token and offer a retry.
      setLoadError(error);
    }
  }, []);

  useEffect(() => {
    setSessionLostHandler(endSession);
    return tokenStorage.onChangeInOtherTab((nextToken) => {
      applyToken(nextToken);
      if (nextToken) setNotice('');
    });
  }, [applyToken, endSession]);

  useEffect(() => {
    if (token && !user) loadUser();
  }, [token, user, loadUser]);

  useSessionSocket(token, endSession);

  const login = useCallback(async (credentials) => {
    const { data } = await api.login(credentials);
    tokenStorage.set(data.token);
    setToken(data.token);
    setUser(data.user);
    setNotice('');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Log out here even if the server cannot be reached.
    }
    tokenStorage.clear();
    applyToken(null);
    setNotice('');
  }, [applyToken]);

  const value = useMemo(
    () => ({ user, notice, loadError, isLoading: Boolean(token) && !user, loadUser, login, logout }),
    [user, notice, loadError, token, loadUser, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
