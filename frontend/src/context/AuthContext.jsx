import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { UNAUTHORIZED_EVENT } from '../services/apiClient';
import { TOKEN_KEY, USER_KEY, clearSession, getToken, readSession, saveSession } from '../utils/authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Khôi phục phiên đăng nhập (user + token) từ localStorage ngay khi tải/refresh trang
  const [session, setSession] = useState(readSession);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  // Đồng bộ đăng nhập/đăng xuất giữa các tab trình duyệt
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === USER_KEY || e.key === TOKEN_KEY || e.key === null) {
        setSession(readSession());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Backend từ chối token (hết hạn / không hợp lệ) thì tự đăng xuất.
  // Bỏ qua nếu token bị từ chối không còn là token hiện tại (vd. vừa đăng nhập lại).
  useEffect(() => {
    const onUnauthorized = (e) => {
      if (e.detail?.token === getToken()) {
        logout();
      }
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [logout]);

  const register = useCallback((email, password) => authService.register(email, password), []);

  const login = useCallback(async (email, password) => {
    const { token, user } = await authService.login(email, password);
    saveSession(user, token);
    setSession({ user, token });
    return user;
  }, []);

  const user = session?.user ?? null;
  const token = session?.token ?? null;

  const value = useMemo(
    () => ({ user, token, isAuthenticated: !!user, register, login, logout }),
    [user, token, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được dùng bên trong <AuthProvider>');
  }
  return context;
}
