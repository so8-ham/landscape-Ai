import React, { createContext, useCallback, useEffect, useState } from "react";
import {
  getStoredToken,
  onUnauthorized,
  removeStoredToken,
  setStoredToken,
} from "../services/api";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
  type LoginPayload,
  type RegisterPayload,
  type UpdateProfilePayload,
} from "../services/authService";
import { adminLoginApi, adminLogoutApi } from "../services/adminService";
import type { User } from "../types/models";

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (credentials: LoginPayload) => Promise<User>;
  adminLogin: (credentials: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: (options?: { isAdminLogout?: boolean }) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const clearSession = useCallback(async () => {
    await removeStoredToken();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const token = await getStoredToken();
      if (!token) {
        setUser(null);
        return null;
      }
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch {
      await clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const unsubscribe = onUnauthorized(() => {
      setUser(null);
    });
    return unsubscribe;
  }, []);

  const login = async (credentials: LoginPayload): Promise<User> => {
    const { user: loggedInUser, token } = await loginUser(credentials);
    await setStoredToken(token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const adminLogin = async (credentials: LoginPayload): Promise<User> => {
    const { user: loggedInAdmin, token } = await adminLoginApi(credentials);
    await setStoredToken(token);
    setUser(loggedInAdmin);
    return loggedInAdmin;
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    const { user: registeredUser, token } = await registerUser(payload);
    await setStoredToken(token);
    setUser(registeredUser);
    return registeredUser;
  };

  const updateProfile = async (
    payload: UpdateProfilePayload
  ): Promise<User> => {
    const updatedUser = await updateUserProfile(payload);
    setUser(updatedUser);
    return updatedUser;
  };

  const logout = async (options: { isAdminLogout?: boolean } = {}) => {
    try {
      if (options.isAdminLogout) {
        await adminLogoutApi();
      } else {
        await logoutUser();
      }
    } catch {
      // ignore network failure during stateless logout
    } finally {
      await clearSession();
    }
  };

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin,
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
