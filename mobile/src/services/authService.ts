import api from "./api";
import type { AccountType, ApiResponse, User, UserRole } from "../types/models";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  accountType: AccountType;
  businessName?: string;
  role?: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSessionData {
  user: User;
  token: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string | null;
  accountType?: AccountType;
  businessName?: string | null;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export const registerUser = async (
  payload: RegisterPayload
): Promise<AuthSessionData> => {
  const { data } = await api.post<ApiResponse<AuthSessionData>>(
    "/auth/register",
    payload
  );
  return data.data;
};

export const loginUser = async (
  payload: LoginPayload
): Promise<AuthSessionData> => {
  const { data } = await api.post<ApiResponse<AuthSessionData>>(
    "/auth/login",
    payload
  );
  return data.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const { data } = await api.get<ApiResponse<{ user: User }>>("/auth/me");
  return data.data.user;
};

export const updateUserProfile = async (
  payload: UpdateProfilePayload
): Promise<User> => {
  const { data } = await api.put<ApiResponse<{ user: User }>>(
    "/auth/profile",
    payload
  );
  return data.data.user;
};

export const changeUserPassword = async (
  payload: ChangePasswordPayload
): Promise<{ token?: string }> => {
  const { data } = await api.put<ApiResponse<{ token?: string }>>(
    "/auth/change-password",
    payload
  );
  return data.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post("/auth/logout");
};
