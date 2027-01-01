import { useCallback, useEffect, useState } from "react";
import { DatabaseBackup, Download, RefreshCw, Upload } from "lucide-react";
import {
  exportAdminBackupBlob,
  getAdminBackups,
  getAdminSystemHealth,
  restoreAdminBackupSnapshot,
} from "../../services/adminService.js";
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
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  const [backupBusy, setBackupBusy] = useState(false);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [healthData, backupList] = await Promise.all([
        getAdminSystemHealth(),
        getAdminBackups().catch(() => []),
      ]);
      setSystem(healthData);
      setBackups(backupList || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to retrieve system health."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const handleExportBackup = async () => {
    setBackupBusy(true);
    setBackupMessage("");
    setError("");
    try {
      const res = await exportAdminBackupBlob("Manual export from Admin System");
      setBackupMessage(`Downloaded backup: ${res.filename}`);
      const updatedList = await getAdminBackups().catch(() => backups);
      setBackups(updatedList);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to export database backup."));
    } finally {
      setBackupBusy(false);
    }
  };

  const handleVerifyUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupBusy(true);
    setBackupMessage("");
    setError("");
    try {
      const text = await file.text();
      const snapshot = JSON.parse(text);
      const res = await restoreAdminBackupSnapshot({
        snapshot,
        dryRun: true,
        notes: `Dry-run integrity check of ${file.name}`,
      });
      setBackupMessage(
        `${res.message} (SHA-256 verified: ${res.data?.checksumSha256?.slice(0, 12)}...)`
      );
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          "Invalid backup JSON file or checksum mismatch."
        )
      );
    } finally {
      setBackupBusy(false);
      e.target.value = "";
    }
  };

  if (loading) return <PageLoader label="Checking system services..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#666666] tabular-nums">
          Last checked: {formatDateTime(system?.timestamp)}
        </p>
        <button
          type="button"
          onClick={loadHealth}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#333333] hover:bg-[#FAF7F2]"
        >
          <RefreshCw size={13} />
          <span>Refresh Health</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {backupMessage && (
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs text-[#15803D]">
          {backupMessage}
        </div>
      )}

      {system && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">Backend API Status</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#111111]">
                {system.backendStatus}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.backendStatus === "UP" ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.environment}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#666666] tabular-nums">
              Uptime: {formatUptime(system.uptimeSeconds)}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">MongoDB Connection</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#111111]">
                {system.database?.connected ? "Connected" : "Disconnected"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.database?.connected ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.database?.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#666666]">
              Database: {system.database?.database || "Unavailable"}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">Cloudinary Storage</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#111111]">
                {system.cloudinary?.reachable ? "Connected" : "Unreachable"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.cloudinary?.reachable ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.cloudinary?.configured ? "Configured" : "Not Set"}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#666666]">
              {system.cloudinary?.message}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">AI Extraction Engine</span>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-[#111111]">
                {system.ai?.provider}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  system.ai?.configured ? "COMPLETED" : "FAILED"
                )}`}
              >
                {system.ai?.configured ? "Configured" : "Missing Key"}
              </span>
            </div>
            <p className="font-mono-id mt-2 text-xs text-[#666666]">
              Model: {system.ai?.model}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">
              Document Storage Usage
            </span>
            <p className="mt-2 text-lg font-bold text-[#111111] tabular-nums">
              {formatFileSize(system.storageUsage?.totalBytes || 0)}
            </p>
            <p className="mt-2 text-xs text-[#666666] tabular-nums">
              Active tracked files: {system.storageUsage?.totalFiles ?? 0}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
            <span className="text-xs text-[#666666]">
              Runtime API Error Counts
            </span>
            <div className="mt-2 flex gap-6 text-sm font-bold text-[#111111] tabular-nums">
              <span>4xx: {system.errorMetrics?.total4xxErrors ?? 0}</span>
              <span className="text-[#DC2626]">
                5xx: {system.errorMetrics?.total5xxErrors ?? 0}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#666666] tabular-nums">
              Last error:{" "}
              {system.errorMetrics?.lastErrorAt
                ? formatDateTime(system.errorMetrics.lastErrorAt)
                : "None since startup"}
            </p>
          </div>
        </div>
      )}

      {/* Database Backup & Recovery Section */}
      <div className="rounded-3xl border border-[#E6DFD5] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E6DFD5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <DatabaseBackup size={18} className="text-[#438D93]" />
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                Database Backup & Recovery
              </h2>
              <p className="text-xs text-[#666666]">
                Export checksummed JSON snapshots or verify a backup file before
                restoring.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={backupBusy}
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
            >
              <Download size={13} />
              <span>Export Backup (JSON)</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D8D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#333333] hover:bg-[#FAF7F2]">
              <Upload size={13} />
              <span>Verify Backup File</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleVerifyUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {backups.length === 0 ? (
          <p className="px-5 py-6 text-center text-xs text-[#666666]">
            No backups exported yet. Click &quot;Export Backup (JSON)&quot; or
            run <span className="font-mono-id">npm run backup</span> inside{" "}
            <span className="font-mono-id">server/</span>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD5] bg-[#FAF7F2] text-[#666666]">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Backup File</th>
                  <th className="px-5 py-2.5 font-medium">Records</th>
                  <th className="px-5 py-2.5 font-medium">Size</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {backups.map((b) => (
                  <tr key={b._id}>
                    <td className="font-mono-id px-5 py-3 text-[#111111]">
                      {b.backupName}
                    </td>
                    <td className="px-5 py-3 text-[#333333] tabular-nums">
                      {b.totalDocuments}
                    </td>
                    <td className="px-5 py-3 text-[#333333] tabular-nums">
                      {formatFileSize(b.sizeBytes)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                          b.status === "RESTORED" ? "COMPLETED" : b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#666666] tabular-nums">
                      {formatDateTime(b.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSystem;
