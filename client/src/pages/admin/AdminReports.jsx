import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import {
  downloadAdminReportBlob,
  getAdminReports,
  regenerateAdminReport,
} from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { InlineSpinner, TableSkeleton } from "../../components/common/Loader.jsx";
import { AdminPagination, AdminToast } from "../../components/admin/AdminShared.jsx";

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    startDate: "",
    endDate: "",
    status: "",
    page: 1,
  });

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminReports({ ...filters, limit: 12 });
      setReports(res.reports || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load reports."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleRegenerate = async (report) => {
    setBusyId(report._id);
    try {
      await regenerateAdminReport(report._id, "Admin regenerated report");
      setToast({
        type: "success",
        text: `Report ${report.reportNumber} regenerated.`,
      });
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const handleDownload = async (report) => {
    setBusyId(report._id);
    try {
      await downloadAdminReportBlob(report._id, report.analysisNumber);
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-3xl border border-[#E6DFD5] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            size={15}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-3 top-3 text-[#9A9287]"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            placeholder="Search report or property..."
            className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] py-1.5 pl-9 pr-3 text-xs focus:border-[#438D93] focus:outline-none"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs"
        >
          <option value="">All Outcomes</option>
          <option value="COMPLETED">Ready (Completed)</option>
          <option value="FAILED">Failed</option>
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) =>
            setFilters((p) => ({ ...p, startDate: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] px-3 text-xs"
        />

        <input
          type="date"
          value={filters.endDate}
          onChange={(e) =>
            setFilters((p) => ({ ...p, endDate: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] px-3 text-xs"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : reports.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0C5] bg-white p-10 text-center text-xs text-[#666666]">
          No reports found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-xs">
              <thead className="bg-[#FAF7F2] font-medium text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Report #</th>
                  <th className="px-4 py-3">Property / User</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Generated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {reports.map((r) => {
                  const isBusy = busyId === r._id;
                  return (
                    <tr key={r._id} className="hover:bg-[#FAF7F2]">
                      <td className="font-mono-id px-4 py-3 font-medium text-[#111111]">
                        {r.reportNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#333333]">
                          {r.property?.propertyName || "—"}
                        </p>
                        <p className="text-[#666666]">{r.user?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                            r.reportStatus === "READY" ? "COMPLETED" : "FAILED"
                          )}`}
                        >
                          {r.reportStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {r.riskLevel ? (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${getRiskBadgeClasses(
                              r.riskLevel
                            )}`}
                          >
                            {r.riskScore}/100 {r.riskLevel}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#666666] tabular-nums">
                        {formatDateTime(r.generatedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {r.reportStatus === "READY" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRegenerate(r)}
                              className="inline-flex items-center gap-1 rounded border border-[#E6DFD5] px-2.5 py-1 text-[11px] font-medium text-[#333333] hover:bg-[#FAF7F2] disabled:opacity-50"
                            >
                              <RefreshCw size={12} />
                              <span>Regenerate</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDownload(r)}
                              className="inline-flex items-center gap-1 rounded bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-50"
                            >
                              {isBusy ? (
                                <InlineSpinner size={12} />
                              ) : (
                                <Download size={12} />
                              )}
                              <span>PDF</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#DC2626]">
                            {r.errorMessage ? "Generation failed" : "Unavailable"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminPagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminReports;
