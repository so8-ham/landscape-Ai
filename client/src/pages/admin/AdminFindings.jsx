import { useCallback, useEffect, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import {
  getAdminFindings,
  reviewAdminFinding,
} from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDate,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { TableSkeleton } from "../../components/common/Loader.jsx";
import {
  AdminPagination,
  AdminToast,
  ConfirmDialog,
} from "../../components/admin/AdminShared.jsx";

const FINDING_TYPES = [
  "OWNER_MISMATCH",
  "SURVEY_NUMBER_MISMATCH",
  "AREA_MISMATCH",
  "REGISTRATION_DETAILS_MISMATCH",
  "MISSING_DOCUMENT",
  "MISSING_INFORMATION",
  "DOCUMENT_DATE_INCONSISTENCY",
  "LOW_EXTRACTION_CONFIDENCE",
  "POSSIBLE_ENCUMBRANCE_INDICATOR",
  "MANUAL_REVIEW_REQUIRED",
];

const AdminFindings = () => {
  const [findings, setFindings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });

  const [filters, setFilters] = useState({
    search: "",
    severity: "",
    findingType: "",
    status: "",
    page: 1,
  });

  const [detailModal, setDetailModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadFindings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminFindings({ ...filters, limit: 12 });
      setFindings(res.findings || []);
      setCategories(res.categoryBreakdown || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load findings."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadFindings();
  }, [loadFindings]);

  const handleReviewSave = async () => {
    if (!reviewModal) return;
    setBusy(true);
    try {
      await reviewAdminFinding(reviewModal.finding._id, {
        status: reviewModal.status,
        reviewNote: reviewModal.reviewNote,
      });
      setReviewModal(null);
      setToast({
        type: "success",
        text: "Finding review recorded (original finding & risk score preserved).",
      });
      await loadFindings();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <span
              key={c.category}
              className="rounded-2xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs text-[#333333] tabular-nums"
            >
              {c.category}: <strong>{c.count}</strong>
            </span>
          ))}
        </div>
      )}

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
            placeholder="Search findings..."
            className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] py-1.5 pl-9 pr-3 text-xs focus:border-[#438D93] focus:outline-none"
          />
        </div>

        <select
          value={filters.severity}
          onChange={(e) =>
            setFilters((p) => ({ ...p, severity: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs"
        >
          <option value="">All Severities</option>
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>

        <select
          value={filters.findingType}
          onChange={(e) =>
            setFilters((p) => ({ ...p, findingType: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs"
        >
          <option value="">All Finding Types</option>
          {FINDING_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">OPEN</option>
          <option value="UNDER_REVIEW">UNDER_REVIEW</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="DISMISSED">DISMISSED</option>
        </select>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : findings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0C5] bg-white p-10 text-center text-xs text-[#666666]">
          No findings match the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-xs">
              <thead className="bg-[#FAF7F2] font-medium text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Finding</th>
                  <th className="px-4 py-3">Property / Analysis</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {findings.map((f) => (
                  <tr key={f._id} className="hover:bg-[#FAF7F2]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#111111]">{f.title}</p>
                      <p className="font-mono-id text-[11px] text-[#666666]">
                        {f.category} • {f.findingType}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[#333333]">
                        {f.propertyId?.propertyName || "—"}
                      </p>
                      <p className="font-mono-id text-[11px] text-[#666666]">
                        {f.analysisId?.analysisNumber || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getRiskBadgeClasses(
                          f.severity
                        )}`}
                      >
                        {f.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                          f.status
                        )}`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#666666] tabular-nums">
                      {formatDate(f.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailModal(f)}
                          className="rounded border border-[#E6DFD5] p-1.5 text-[#555555] hover:bg-[#FAF7F2]"
                        >
                          <Eye size={14} strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewModal({
                              finding: f,
                              status: f.status,
                              reviewNote: f.reviewNote || "",
                            })
                          }
                          className="rounded border border-[#438D93] bg-[#EAF4F4] px-2.5 py-1 text-[11px] font-medium text-[#438D93] hover:bg-[#CCFBF1]"
                        >
                          Review
                        </button>
                      </div>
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

      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E6DFD5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
              <h3 className="text-sm font-semibold text-[#111111]">
                {detailModal.title}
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
              <p className="text-[#333333]">{detailModal.description}</p>
              <div className="grid grid-cols-2 gap-2 rounded border border-[#E6DFD5] bg-[#FAF7F2] p-3">
                <div>
                  <span className="text-[#666666]">Expected:</span>{" "}
                  {detailModal.expectedValue || "—"}
                </div>
                <div>
                  <span className="text-[#666666]">Detected:</span>{" "}
                  {detailModal.detectedValue || "—"}
                </div>
              </div>
              {detailModal.evidence?.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-semibold text-[#111111]">
                    Evidence Citations
                  </span>
                  {detailModal.evidence.map((ev, i) => (
                    <div
                      key={i}
                      className="rounded border border-[#E6DFD5] p-2.5 text-[11px]"
                    >
                      Page {ev.pageNumber || 1} —{" "}
                      {ev.textSnippet || ev.extractedValue}
                    </div>
                  ))}
                </div>
              )}
              {detailModal.reviewedBy && (
                <p className="text-[11px] text-[#666666]">
                  Last reviewed by {detailModal.reviewedBy.name} (
                  {formatDate(detailModal.reviewedAt)}) —{" "}
                  {detailModal.reviewNote || "No note"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(reviewModal)}
        title="Manual Finding Review"
        message="Original AI finding text and risk score contribution remain unchanged."
        confirmLabel="Save Review"
        busy={busy}
        onConfirm={handleReviewSave}
        onCancel={() => setReviewModal(null)}
      >
        <div className="space-y-2.5">
          <select
            value={reviewModal?.status || "OPEN"}
            onChange={(e) =>
              setReviewModal((p) => ({ ...p, status: e.target.value }))
            }
            className="w-full rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs"
          >
            <option value="OPEN">OPEN</option>
            <option value="UNDER_REVIEW">UNDER_REVIEW</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="DISMISSED">DISMISSED</option>
          </select>
          <textarea
            rows={2}
            value={reviewModal?.reviewNote || ""}
            onChange={(e) =>
              setReviewModal((p) => ({ ...p, reviewNote: e.target.value }))
            }
            placeholder="Record reason for review status update..."
            className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
          />
        </div>
      </ConfirmDialog>

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminFindings;
