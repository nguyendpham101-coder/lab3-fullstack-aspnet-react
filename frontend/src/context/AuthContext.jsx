import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const STORAGE_KEY = 'auth_user';

const AuthContext = createContext(null);

// Đọc user đã lưu trong localStorage (trả về null nếu không có hoặc dữ liệu hỏng)
function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && parsed.id && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // localStorage có thể bị chặn (chế độ riêng tư...): vẫn giữ user trong state
  }
}

export function AuthProvider({ children }) {
  // Khôi phục phiên đăng nhập từ localStorage ngay khi tải/refresh trang
  const [user, setUser] = useState(readStoredUser);

  // Đồng bộ đăng nhập/đăng xuất giữa các tab trình duyệt
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        setUser(readStoredUser());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const register = useCallback((email, password) => authService.register(email, password), []);

  const login = useCallback(async (email, password) => {
    const loggedInUser = await authService.login(email, password);
    writeStoredUser(loggedInUser);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(() => {
    writeStoredUser(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, register, login, logout }),
    [user, register, login, logout]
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
