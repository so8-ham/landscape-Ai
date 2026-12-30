import api from "./api.js";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );

export const adminLoginApi = async (payload) => {
  const { data } = await api.post("/admin/auth/login", payload);
  return data.data;
};

export const adminLogoutApi = async () => {
  const { data } = await api.post("/admin/auth/logout");
  return data;
};

export const getAdminDashboardStats = async () => {
  const { data } = await api.get("/admin/dashboard/stats");
  return data.data.stats;
};

export const getAdminDashboardCharts = async () => {
  const { data } = await api.get("/admin/dashboard/charts");
  return data.data.charts;
};

export const getAdminRecentActivity = async () => {
  const { data } = await api.get("/admin/dashboard/recent-activity");
  return data.data;
};

export const getAdminUsers = async (params = {}) => {
  const { data } = await api.get("/admin/users", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminUserById = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data.data;
};

export const updateAdminUserStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/users/${id}/status`, payload);
  return data.data.user;
};

export const updateAdminUserRole = async (id, payload) => {
  const { data } = await api.patch(`/admin/users/${id}/role`, payload);
  return data.data.user;
};

export const getAdminProperties = async (params = {}) => {
  const { data } = await api.get("/admin/properties", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminPropertyById = async (id) => {
  const { data } = await api.get(`/admin/properties/${id}`);
  return data.data;
};

export const archiveAdminProperty = async (id, reason = "") => {
  const { data } = await api.patch(`/admin/properties/${id}/archive`, {
    reason,
  });
  return data.data.property;
};

export const getAdminDocuments = async (params = {}) => {
  const { data } = await api.get("/admin/documents", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminDocumentById = async (id) => {
  const { data } = await api.get(`/admin/documents/${id}`);
  return data.data;
};

export const downloadAdminDocument = async (id) => {
  const { data } = await api.get(`/admin/documents/${id}/download`);
  const url = data?.data?.downloadUrl;
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }
  return data.data;
};

export const retryAdminDocument = async (id, reason = "") => {
  const { data } = await api.post(`/admin/documents/${id}/retry`, { reason });
  return data.data;
};

export const deleteAdminDocument = async (id, reason = "") => {
  const { data } = await api.delete(`/admin/documents/${id}`, {
    data: { reason },
  });
  return data.data;
};

export const getAdminAnalyses = async (params = {}) => {
  const { data } = await api.get("/admin/analyses", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminAnalysisById = async (id) => {
  const { data } = await api.get(`/admin/analyses/${id}`);
  return data.data.analysis;
};

export const retryAdminAnalysis = async (id, reason = "") => {
  const { data } = await api.post(`/admin/analyses/${id}/retry`, { reason });
  return data.data.analysis;
};

export const getAdminFindings = async (params = {}) => {
  const { data } = await api.get("/admin/findings", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminFindingById = async (id) => {
  const { data } = await api.get(`/admin/findings/${id}`);
  return data.data.finding;
};

export const reviewAdminFinding = async (id, payload) => {
  const { data } = await api.patch(`/admin/findings/${id}/status`, payload);
  return data.data.finding;
};

export const getAdminReports = async (params = {}) => {
  const { data } = await api.get("/admin/reports", {
    params: cleanParams(params),
  });
  return data.data;
};

export const regenerateAdminReport = async (id, reason = "") => {
  const { data } = await api.post(`/admin/reports/${id}/regenerate`, { reason });
  return data.data;
};

export const downloadAdminReportBlob = async (
  analysisId,
  analysisNumber = "REPORT"
) => {
  const response = await api.get(`/admin/reports/${analysisId}/download`, {
    responseType: "blob",
  });
  const blob = new Blob([response.data], { type: "application/pdf" });
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `PropertyGuard-Report-${analysisNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

export const getAdminSystemHealth = async () => {
  const { data } = await api.get("/admin/system/health");
  return data.data.system;
};

export const getAdminActivityLogs = async (params = {}) => {
  const { data } = await api.get("/admin/activity-logs", {
    params: cleanParams(params),
  });
  return data.data;
};

export const getAdminSettings = async () => {
  const { data } = await api.get("/admin/settings");
  return data.data;
};

export const updateAdminSettings = async (payload) => {
  const { data } = await api.put("/admin/settings", payload);
  return data.data.settings;
};

export const getAdminBackups = async () => {
  const { data } = await api.get("/admin/backups");
  return data.data.backups;
};

export const exportAdminBackupBlob = async (notes = "") => {
  const response = await api.post(
    "/admin/backups/export",
    { notes },
    { responseType: "blob" }
  );
  const disposition = response.headers?.["content-disposition"] || "";
  const match = disposition.match(/filename="?([^"]+)"?/);
  const filename = match ? match[1] : `propertyguard-backup-${Date.now()}.json`;

  const blob = new Blob([response.data], { type: "application/json" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
  return { filename, checksum: response.headers?.["x-backup-checksum"] || "" };
};

export const restoreAdminBackupSnapshot = async ({
  snapshot,
  dryRun = true,
  notes = "",
}) => {
  const { data } = await api.post("/admin/backups/restore", {
    snapshot,
    dryRun,
    notes,
  });
  return data;
};

export const getAdminPayments = async (params = {}) => {
  const { data } = await api.get("/admin/payments", {
    params: cleanParams(params),
  });
  return data.data;
};
