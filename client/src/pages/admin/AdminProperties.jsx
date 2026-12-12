import { useCallback, useEffect, useState } from "react";
import { Archive, Eye, Search, X } from "lucide-react";
import {
  archiveAdminProperty,
  getAdminProperties,
  getAdminPropertyById,
} from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDate,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
  PROPERTY_STATUSES,
} from "../../utils/formatDate.js";
import { TableSkeleton } from "../../components/common/Loader.jsx";
import {
  AdminPagination,
  AdminToast,
  ConfirmDialog,
} from "../../components/admin/AdminShared.jsx";

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });

  const [filters, setFilters] = useState({
    search: "",
    state: "",
    district: "",
    status: "",
    page: 1,
  });

  const [detailModal, setDetailModal] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminProperties({ ...filters, limit: 12 });
      setProperties(res.properties || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load properties."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleInspect = async (id) => {
    try {
      const data = await getAdminPropertyById(id);
      setDetailModal(data);
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setBusy(true);
    try {
      await archiveAdminProperty(archiveTarget._id, reason);
      setArchiveTarget(null);
      setReason("");
      setToast({ type: "success", text: "Property archived." });
      await loadProperties();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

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
            placeholder="Search name or location..."
            className="min-h-[38px] w-full rounded-md border border-[#D1D5DB] py-1.5 pl-9 pr-3 text-xs focus:border-[#0F766E] focus:outline-none"
          />
        </div>
        <input
          type="text"
          value={filters.state}
          onChange={(e) =>
            setFilters((p) => ({ ...p, state: e.target.value, page: 1 }))
          }
          placeholder="State"
          className="min-h-[38px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
        />
        <input
          type="text"
          value={filters.district}
          onChange={(e) =>
            setFilters((p) => ({ ...p, district: e.target.value, page: 1 }))
          }
          placeholder="District"
          className="min-h-[38px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
        />
        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs focus:border-[#0F766E] focus:outline-none"
        >
          <option value="">All Statuses</option>
          {PROPERTY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : properties.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white p-10 text-center text-xs text-[#64748B]">
          No properties found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
              <thead className="bg-[#F8FAFC] font-medium text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Owner Account</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Docs</th>
                  <th className="px-4 py-3">Analysis</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {properties.map((p) => (
                  <tr key={p._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">
                        {p.propertyName}
                      </p>
                      <p className="text-[#64748B]">{p.propertyType}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#334155]">
                        {p.userId?.name || "—"}
                      </p>
                      <p className="text-[#64748B]">{p.userId?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {[p.city, p.district, p.state].filter(Boolean).join(", ")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {p.documentCount ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      {p.latestAnalysisId ? (
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                            p.latestAnalysisId.riskLevel
                              ? getRiskBadgeClasses(p.latestAnalysisId.riskLevel)
                              : getStatusBadgeClasses(
                                  p.latestAnalysisId.analysisStatus
                                )
                          }`}
                        >
                          {p.latestAnalysisId.riskLevel
                            ? `${p.latestAnalysisId.riskScore}/100`
                            : p.latestAnalysisId.analysisStatus}
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">None</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#64748B] tabular-nums">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleInspect(p._id)}
                          className="rounded border border-[#E5E7EB] p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
                        >
                          <Eye size={14} strokeWidth={1.5} />
                        </button>
                        {p.status !== "ARCHIVED" && (
                          <button
                            type="button"
                            onClick={() => {
                              setReason("");
                              setArchiveTarget(p);
                            }}
                            title="Archive property"
                            className="rounded border border-[#E5E7EB] p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Archive size={14} strokeWidth={1.5} />
                          </button>
                        )}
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
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {detailModal.property.propertyName}
              </h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs">
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-[#64748B]">Owner Account:</span>{" "}
                  {detailModal.property.userId?.email}
                </div>
                <div>
                  <span className="text-[#64748B]">Type:</span>{" "}
                  {detailModal.property.propertyType}
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[#64748B]">Address:</span>{" "}
                  {detailModal.property.fullAddress}
                </div>
              </div>
              <div>
                <h4 className="mb-1.5 font-semibold text-[#0F172A]">
                  Documents ({detailModal.documents.length})
                </h4>
                <ul className="divide-y divide-[#F1F5F9] rounded border border-[#E5E7EB]">
                  {detailModal.documents.map((d) => (
                    <li
                      key={d._id}
                      className="flex justify-between px-3 py-2"
                    >
                      <span>{d.documentName}</span>
                      <span className="text-[#64748B]">{d.processingStatus}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Property"
        message={`Archive "${archiveTarget?.propertyName}"?`}
        confirmLabel="Archive"
        danger
        busy={busy}
        onConfirm={handleArchive}
        onCancel={() => setArchiveTarget(null)}
      >
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for administrative archival"
          className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-xs"
        />
      </ConfirmDialog>

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminProperties;
