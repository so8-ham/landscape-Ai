import { createContext, useCallback, useEffect, useState } from "react";
import { TOKEN_STORAGE_KEY } from "../services/api.js";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from "../services/authService.js";
import { adminLoginApi } from "../services/adminService.js";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("pg:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("pg:unauthorized", handleUnauthorized);
    };
  }, [clearSession]);

  const login = async (credentials) => {
    const { user: loggedInUser, token } = await loginUser(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const adminLogin = async (credentials) => {
    const { user: loggedInAdmin, token } = await adminLoginApi(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(loggedInAdmin);
    return loggedInAdmin;
  };

  const register = async (payload) => {
    const { user: registeredUser, token } = await registerUser(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(registeredUser);
    return registeredUser;
  };

  const updateProfile = async (payload) => {
    const updatedUser = await updateUserProfile(payload);
    setUser(updatedUser);
    return updatedUser;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore network failure during stateless logout
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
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
