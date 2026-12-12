import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { getAdminSystemHealth } from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDateTime,
  formatFileSize,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { PageLoader } from "../../components/common/Loader.jsx";

const formatUptime = (seconds = 0) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${m}m ${s}s`;
};

const AdminSystem = () => {
  const [system, setSystem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminSystemHealth();
      setSystem(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to retrieve system health."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  if (loading) return <PageLoader label="Checking system services..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#64748B] tabular-nums">
          Last checked: {formatDateTime(system?.timestamp)}
        </p>
        <button
          type="button"
          onClick={loadHealth}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
        >
          <RefreshCw size={13} />
          <span>Refresh Health</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {system && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">Backend API Status</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#0F172A]">
                {system.backendStatus}
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.backendStatus === "UP" ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.environment}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#64748B] tabular-nums">
              Uptime: {formatUptime(system.uptimeSeconds)}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">MongoDB Connection</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#0F172A]">
                {system.database?.connected ? "Connected" : "Disconnected"}
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.database?.connected ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.database?.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              Database: {system.database?.database || "Unavailable"}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">Cloudinary Storage</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#0F172A]">
                {system.cloudinary?.reachable ? "Connected" : "Unreachable"}
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.cloudinary?.reachable ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.cloudinary?.configured ? "Configured" : "Not Set"}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              {system.cloudinary?.message}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">AI Extraction Engine</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#0F172A]">
                {system.ai?.provider}
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.ai?.configured ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.ai?.configured ? "Configured" : "Missing Key"}
              </span>
            </div>
            <p className="font-mono-id mt-2 text-xs text-[#64748B]">
              Model: {system.ai?.model}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">
              Document Storage Usage
            </span>
            <p className="mt-2 text-lg font-bold text-[#0F172A] tabular-nums">
              {formatFileSize(system.storageUsage?.totalBytes || 0)}
            </p>
            <p className="mt-2 text-xs text-[#64748B] tabular-nums">
              Active tracked files: {system.storageUsage?.totalFiles ?? 0}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <span className="text-xs text-[#64748B]">
              Runtime API Error Counts
            </span>
            <div className="mt-2 flex gap-6 text-sm font-bold text-[#0F172A] tabular-nums">
              <span>4xx: {system.errorMetrics?.total4xxErrors ?? 0}</span>
              <span className="text-[#DC2626]">
                5xx: {system.errorMetrics?.total5xxErrors ?? 0}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#64748B] tabular-nums">
              Last error:{" "}
              {system.errorMetrics?.lastErrorAt
                ? formatDateTime(system.errorMetrics.lastErrorAt)
                : "None since startup"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSystem;
