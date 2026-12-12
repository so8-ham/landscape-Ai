import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { getAdminActivityLogs } from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { TableSkeleton } from "../../components/common/Loader.jsx";
import { AdminPagination } from "../../components/admin/AdminShared.jsx";

const ACTION_TYPES = [
  "USER_REGISTER",
  "USER_LOGIN",
  "ADMIN_LOGIN",
  "ADMIN_LOGOUT",
  "USER_STATUS_CHANGED",
  "USER_ROLE_CHANGED",
  "PROPERTY_ARCHIVED",
  "DOCUMENT_ACCESSED",
  "DOCUMENT_RETRY",
  "DOCUMENT_DELETED",
  "ANALYSIS_RETRY",
  "FINDING_REVIEWED",
  "REPORT_REGENERATED",
  "SETTINGS_UPDATED",
];

const AdminActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    actionType: "",
    outcome: "",
    startDate: "",
    page: 1,
  });

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminActivityLogs({ ...filters, limit: 15 });
      setLogs(res.logs || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load activity logs."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            size={15}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-3 top-3 text-[#94A3B8]"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            placeholder="Search reason or target..."
            className="min-h-[38px] w-full rounded-md border border-[#D1D5DB] py-1.5 pl-9 pr-3 text-xs focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <select
          value={filters.actionType}
          onChange={(e) =>
            setFilters((p) => ({ ...p, actionType: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs"
        >
          <option value="">All Action Types</option>
          {ACTION_TYPES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          value={filters.outcome}
          onChange={(e) =>
            setFilters((p) => ({ ...p, outcome: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs"
        >
          <option value="">All Outcomes</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILED">FAILED</option>
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) =>
            setFilters((p) => ({ ...p, startDate: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] px-3 text-xs"
        />
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white p-10 text-center text-xs text-[#64748B]">
          No activity logs match your filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
              <thead className="bg-[#F8FAFC] font-medium text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3">Reason / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#F8FAFC]">
                    <td className="whitespace-nowrap px-4 py-3 text-[#64748B] tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">
                        {log.adminId?.name || "Admin"}
                      </p>
                      <p className="text-[#64748B]">{log.adminId?.email}</p>
                    </td>
                    <td className="font-mono-id px-4 py-3 text-[#0F172A]">
                      {log.actionType}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {log.targetType}
                      {log.targetId ? ` (${log.targetId.slice(-6)})` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                          log.outcome === "SUCCESS" ? "COMPLETED" : "FAILED"
                        )}`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 text-[#334155]">
                      {log.reason || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminPagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />
    </div>
  );
};

export default AdminActivityLogs;
