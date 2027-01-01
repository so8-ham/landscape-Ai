import { useCallback, useEffect, useState } from "react";
import { Eye, RotateCcw, X } from "lucide-react";
import {
  getAdminAnalyses,
  getAdminAnalysisById,
  retryAdminAnalysis,
} from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { InlineSpinner, TableSkeleton } from "../../components/common/Loader.jsx";
import { AdminPagination, AdminToast } from "../../components/admin/AdminShared.jsx";

const AdminAnalyses = () => {
  const [analyses, setAnalyses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  const [filters, setFilters] = useState({
    analysisStatus: "",
    startDate: "",
    endDate: "",
    page: 1,
  });

  const loadAnalyses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminAnalyses({ ...filters, limit: 12 });
      setAnalyses(res.analyses || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load analyses."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  const handleInspect = async (id) => {
    try {
      const data = await getAdminAnalysisById(id);
      setDetailModal(data);
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    }
  };

  const handleRetry = async (id) => {
    setBusyId(id);
    try {
      await retryAdminAnalysis(id, "Admin retried failed analysis job");
      setToast({ type: "success", text: "Analysis retried and completed." });
      await loadAnalyses();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
      await loadAnalyses();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-3xl border border-[#E6DFD5] bg-white p-4 sm:grid-cols-3">
        <select
          value={filters.analysisStatus}
          onChange={(e) =>
            setFilters((p) => ({ ...p, analysisStatus: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="FAILED">FAILED</option>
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
      ) : analyses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0C5] bg-white p-10 text-center text-xs text-[#666666]">
          No analyses found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-xs">
              <thead className="bg-[#FAF7F2] font-medium text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Analysis #</th>
                  <th className="px-4 py-3">Property / User</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Started</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {analyses.map((a) => {
                  const isBusy = busyId === a._id;
                  return (
                    <tr key={a._id} className="hover:bg-[#FAF7F2]">
                      <td className="font-mono-id px-4 py-3 font-medium text-[#111111]">
                        {a.analysisNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#333333]">
                          {a.propertyId?.propertyName || "—"}
                        </p>
                        <p className="text-[#666666]">{a.userId?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                            a.analysisStatus
                          )}`}
                        >
                          {a.analysisStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {a.riskLevel ? (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${getRiskBadgeClasses(
                              a.riskLevel
                            )}`}
                          >
                            {a.riskScore}/100 {a.riskLevel}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#555555] tabular-nums">
                        {a.durationMs !== null
                          ? `${(a.durationMs / 1000).toFixed(1)}s`
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#666666] tabular-nums">
                        {formatDateTime(a.startedAt || a.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(a.analysisStatus === "FAILED" ||
                            a.analysisStatus === "PENDING") && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRetry(a._id)}
                              className="inline-flex items-center gap-1 rounded border border-[#438D93] bg-[#EAF4F4] px-2.5 py-1 text-[11px] font-medium text-[#438D93] hover:bg-[#CCFBF1] disabled:opacity-50"
                            >
                              {isBusy ? (
                                <InlineSpinner size={12} />
                              ) : (
                                <RotateCcw size={12} />
                              )}
                              <span>Retry</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleInspect(a._id)}
                            className="rounded border border-[#E6DFD5] p-1.5 text-[#555555] hover:bg-[#FAF7F2]"
                          >
                            <Eye size={14} strokeWidth={1.5} />
                          </button>
                        </div>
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

      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E6DFD5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
              <h3 className="font-mono-id text-sm font-semibold text-[#111111]">
                {detailModal.analysisNumber}
              </h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="rounded p-1 text-[#666666] hover:bg-[#FAF7F2]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              {detailModal.errorMessage && (
                <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-[#DC2626]">
                  <strong>Processing Error:</strong> {detailModal.errorMessage}
                </div>
              )}
              <div>
                <h4 className="mb-1.5 font-semibold text-[#111111]">
                  Extraction Runs ({detailModal.extractionIds?.length || 0})
                </h4>
                <ul className="divide-y divide-[#F0EAE2] rounded border border-[#E6DFD5]">
                  {(detailModal.extractionIds || []).map((ext) => (
                    <li key={ext._id} className="px-3 py-2">
                      <div className="flex justify-between">
                        <span>
                          v{ext.extractionVersion} ({ext.aiModel || "OCR"})
                        </span>
                        <span className="font-medium">{ext.status}</span>
                      </div>
                      {ext.errorMessage && (
                        <p className="mt-1 text-[#DC2626]">{ext.errorMessage}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminAnalyses;
