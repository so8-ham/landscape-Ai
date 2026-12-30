import * as WebBrowser from "expo-web-browser";
import api from "./api";
import { downloadAndShareReportPdf } from "./analysisService";
import type {
  AdminActivityLog,
  AdminStats,
  AdminSystemHealth,
  Analysis,
  ApiResponse,
  DocumentRecord,
  Finding,
  FindingStatus,
  Pagination,
  Property,
  User,
  UserRole,
} from "../types/models";
import type { AuthSessionData, LoginPayload } from "./authService";

const cleanParams = (params: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );

export const adminLoginApi = async (
  payload: LoginPayload
): Promise<AuthSessionData> => {
  const { data } = await api.post<ApiResponse<AuthSessionData>>(
    "/admin/auth/login",
    payload
  );
  return data.data;
};

export const adminLogoutApi = async (): Promise<void> => {
  await api.post("/admin/auth/logout");
};

export const getAdminDashboardStats = async (): Promise<AdminStats> => {
  const { data } = await api.get<ApiResponse<{ stats: AdminStats }>>(
    "/admin/dashboard/stats"
  );
  return data.data.stats;
};

export const getAdminDashboardCharts = async () => {
  const { data } = await api.get<
    ApiResponse<{
      charts: {
        userTrends: Array<{ date: string; count: number }>;
        propertyTrends: Array<{ date: string; count: number }>;
        documentTrends: Array<{ date: string; count: number }>;
        analysisOutcomeDistribution: Array<{ status: string; count: number }>;
        findingSeverityDistribution: Array<{ severity: string; count: number }>;
      };
    }>
  >("/admin/dashboard/charts");
  return data.data.charts;
};

export const getAdminRecentActivity = async () => {
  const { data } = await api.get<
    ApiResponse<{
      recentUsers: User[];
      recentProperties: Property[];
      recentDocuments: DocumentRecord[];
      recentAnalyses: Analysis[];
      recentAdminLogs: AdminActivityLog[];
    }>
  >("/admin/dashboard/recent-activity");
  return data.data;
};

export const getAdminUsers = async (params: Record<string, unknown> = {}) => {
  const { data } = await api.get<
    ApiResponse<{ users: User[]; pagination: Pagination }>
  >("/admin/users", { params: cleanParams(params) });
  return data.data;
};

export const updateAdminUserStatus = async (
  id: string,
  payload: { isActive: boolean; reason?: string }
): Promise<User> => {
  const { data } = await api.patch<ApiResponse<{ user: User }>>(
    `/admin/users/${id}/status`,
    payload
  );
  return data.data.user;
};

export const updateAdminUserRole = async (
  id: string,
  payload: { role: UserRole; reason?: string }
): Promise<User> => {
  const { data } = await api.patch<ApiResponse<{ user: User }>>(
    `/admin/users/${id}/role`,
    payload
  );
  return data.data.user;
};

export const getAdminProperties = async (
  params: Record<string, unknown> = {}
) => {
  const { data } = await api.get<
    ApiResponse<{ properties: Property[]; pagination: Pagination }>
  >("/admin/properties", { params: cleanParams(params) });
  return data.data;
};

export const archiveAdminProperty = async (
  id: string,
  reason = ""
): Promise<Property> => {
  const { data } = await api.patch<ApiResponse<{ property: Property }>>(
    `/admin/properties/${id}/archive`,
    { reason }
  );
  return data.data.property;
};

export const getAdminDocuments = async (
  params: Record<string, unknown> = {}
) => {
  const { data } = await api.get<
    ApiResponse<{ documents: DocumentRecord[]; pagination: Pagination }>
  >("/admin/documents", { params: cleanParams(params) });
  return data.data;
};

export const openAdminSignedDocument = async (id: string): Promise<void> => {
  const { data } = await api.get<ApiResponse<{ downloadUrl?: string }>>(
    `/admin/documents/${id}/download`
  );
  if (data?.data?.downloadUrl) {
    await WebBrowser.openBrowserAsync(data.data.downloadUrl);
  }
};

export const retryAdminDocument = async (id: string, reason = "") => {
  const { data } = await api.post<
    ApiResponse<{ extractionId: string; extractionVersion: number; status: string }>
  >(`/admin/documents/${id}/retry`, { reason });
  return data.data;
};

export const deleteAdminDocument = async (id: string, reason = "") => {
  const { data } = await api.delete(`/admin/documents/${id}`, {
    data: { reason },
  });
  return data.data;
};

export const getAdminAnalyses = async (
  params: Record<string, unknown> = {}
) => {
  const { data } = await api.get<
    ApiResponse<{ analyses: Analysis[]; pagination: Pagination }>
  >("/admin/analyses", { params: cleanParams(params) });
  return data.data;
};

export const retryAdminAnalysis = async (
  id: string,
  reason = ""
): Promise<Analysis> => {
  const { data } = await api.post<ApiResponse<{ analysis: Analysis }>>(
    `/admin/analyses/${id}/retry`,
    { reason }
  );
  return data.data.analysis;
};

export const getAdminFindings = async (
  params: Record<string, unknown> = {}
) => {
  const { data } = await api.get<
    ApiResponse<{
      findings: Finding[];
      categoryBreakdown: Array<{ category: string; count: number }>;
      pagination: Pagination;
    }>
  >("/admin/findings", { params: cleanParams(params) });
  return data.data;
};

export const reviewAdminFinding = async (
  id: string,
  payload: { status: FindingStatus; reviewNote?: string }
): Promise<Finding> => {
  const { data } = await api.patch<ApiResponse<{ finding: Finding }>>(
    `/admin/findings/${id}/status`,
    payload
  );
  return data.data.finding;
};

export const getAdminReports = async (params: Record<string, unknown> = {}) => {
  const { data } = await api.get<
    ApiResponse<{
      reports: Array<{
        _id: string;
        reportNumber: string;
        analysisNumber: string;
        reportStatus: string;
        analysisStatus: string;
        riskScore: number | null;
        riskLevel: string | null;
        totalFindings: number;
        totalDocuments: number;
        errorMessage: string | null;
        property: Pick<Property, "_id" | "propertyName" | "state" | "district"> | null;
        user: Pick<User, "_id" | "name" | "email"> | null;
        generatedAt: string;
      }>;
      pagination: Pagination;
    }>
  >("/admin/reports", { params: cleanParams(params) });
  return data.data;
};

export const downloadAdminReportPdf = async (
  analysisId: string,
  analysisNumber: string
): Promise<string> => {
  return downloadAndShareReportPdf(analysisId, analysisNumber, "/admin/reports");
};

export const getAdminSystemHealth = async (): Promise<AdminSystemHealth> => {
  const { data } = await api.get<ApiResponse<{ system: AdminSystemHealth }>>(
    "/admin/system/health"
  );
  return data.data.system;
};

export const getAdminActivityLogs = async (
  params: Record<string, unknown> = {}
) => {
  const { data } = await api.get<
    ApiResponse<{ logs: AdminActivityLog[]; pagination: Pagination }>
  >("/admin/activity-logs", { params: cleanParams(params) });
  return data.data;
};

export const getAdminSettings = async () => {
  const { data } = await api.get<
    ApiResponse<{
      admin: User;
      settings: {
        maxFileSizeMb: number;
        allowRegistrations: boolean;
        maintenanceNotice: string;
        supportedFileTypes: string[];
        aiProvider: string;
        aiModel: string;
        environment: string;
        updatedAt: string;
      };
    }>
  >("/admin/settings");
  return data.data;
};

export const updateAdminSettings = async (payload: {
  maxFileSizeMb?: number;
  allowRegistrations?: boolean;
  maintenanceNotice?: string;
}) => {
  const { data } = await api.put("/admin/settings", payload);
  return data.data.settings;
};
