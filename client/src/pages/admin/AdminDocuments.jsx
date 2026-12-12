import { useCallback, useEffect, useState } from "react";
import { Download, RotateCcw, Search, Trash2 } from "lucide-react";
import {
  deleteAdminDocument,
  downloadAdminDocument,
  getAdminDocuments,
  retryAdminDocument,
} from "../../services/adminService.js";
import {
  DOCUMENT_TYPE_OPTIONS,
  extractErrorMessage,
  formatDate,
  formatDocumentType,
  formatFileSize,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { InlineSpinner, TableSkeleton } from "../../components/common/Loader.jsx";
import {
  AdminPagination,
  AdminToast,
  ConfirmDialog,
} from "../../components/admin/AdminShared.jsx";

const AdminDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    documentType: "",
    processingStatus: "",
    ocrStatus: "",
    page: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reason, setReason] = useState("");

  const loadDocs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminDocuments({ ...filters, limit: 12 });
      setDocuments(res.documents || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load documents."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handleRetry = async (docId) => {
    setBusyId(docId);
    try {
      const res = await retryAdminDocument(docId, "Admin retried failed OCR/AI");
      setToast({
        type: "success",
        text: `Extraction v${res.extractionVersion} completed.`,
      });
      await loadDocs();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
      await loadDocs();
    } finally {
      setBusyId(null);
    }
  };

  const handleDownload = async (docId) => {
    setBusyId(docId);
    try {
      await downloadAdminDocument(docId);
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await deleteAdminDocument(deleteTarget._id, reason);
      setDeleteTarget(null);
      setReason("");
      setToast({ type: "success", text: "Document removed." });
      await loadDocs();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusyId(null);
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
            placeholder="Search document name..."
            className="min-h-[38px] w-full rounded-md border border-[#D1D5DB] py-1.5 pl-9 pr-3 text-xs focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <select
          value={filters.documentType}
          onChange={(e) =>
            setFilters((p) => ({ ...p, documentType: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs"
        >
          <option value="">All Document Types</option>
          {DOCUMENT_TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={filters.processingStatus}
          onChange={(e) =>
            setFilters((p) => ({
              ...p,
              processingStatus: e.target.value,
              page: 1,
            }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs"
        >
          <option value="">All Processing Statuses</option>
          <option value="UPLOADED">UPLOADED</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="FAILED">FAILED</option>
        </select>

        <select
          value={filters.ocrStatus}
          onChange={(e) =>
            setFilters((p) => ({ ...p, ocrStatus: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 text-xs"
        >
          <option value="">All OCR Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="FAILED">FAILED</option>
        </select>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : documents.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white p-10 text-center text-xs text-[#64748B]">
          No documents found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
              <thead className="bg-[#F8FAFC] font-medium text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Property / User</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">OCR</th>
                  <th className="px-4 py-3">Processing</th>
                  <th className="px-4 py-3">Uploaded</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {documents.map((d) => {
                  const isBusy = busyId === d._id;
                  const canRetry =
                    d.ocrStatus === "FAILED" ||
                    d.processingStatus === "FAILED" ||
                    d.processingStatus === "UPLOADED";
                  return (
                    <tr key={d._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3">
                        <p className="max-w-[200px] truncate font-medium text-[#0F172A]">
                          {d.documentName}
                        </p>
                        <p className="text-[11px] text-[#64748B] tabular-nums">
                          {d.mimeType} • {formatFileSize(d.fileSize)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#334155]">
                          {d.propertyId?.propertyName || "—"}
                        </p>
                        <p className="text-[#64748B]">{d.userId?.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[#334155]">
                        {formatDocumentType(d.documentType)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                            d.ocrStatus
                          )}`}
                        >
                          {d.ocrStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                            d.processingStatus
                          )}`}
                        >
                          {d.processingStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#64748B] tabular-nums">
                        {formatDate(d.uploadedAt || d.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {canRetry && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRetry(d._id)}
                              className="inline-flex items-center gap-1 rounded border border-[#0F766E] bg-[#F0FDFA] px-2 py-1 text-[11px] font-medium text-[#0F766E] hover:bg-[#CCFBF1] disabled:opacity-50"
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
                            disabled={isBusy}
                            onClick={() => handleDownload(d._id)}
                            title="Authorized signed download"
                            className="rounded border border-[#E5E7EB] p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
                          >
                            <Download size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setReason("");
                              setDeleteTarget(d);
                            }}
                            title="Remove invalid/abusive upload"
                            className="rounded border border-[#E5E7EB] p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Uploaded Document"
        message={`Permanently delete "${deleteTarget?.documentName}" from Cloudinary and mark deleted?`}
        confirmLabel="Remove Document"
        danger
        busy={busyId === deleteTarget?._id}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (e.g., invalid or abusive upload)"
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

export default AdminDocuments;
