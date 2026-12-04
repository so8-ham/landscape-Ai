import { useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteDocument,
  downloadDocument,
  updateDocumentType,
} from "../../services/documentService.js";
import {
  extractDocument,
  getDocumentExtractions,
} from "../../services/analysisService.js";
import {
  DOCUMENT_TYPE_OPTIONS,
  extractErrorMessage,
  formatDate,
  formatDateTime,
  formatFileSize,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { InlineSpinner } from "../common/Loader.jsx";

const DocumentList = ({
  documents = [],
  onRefresh,
  selectedDocIds = [],
  onToggleSelect,
}) => {
  const [busyDocId, setBusyDocId] = useState(null);
  const [busyAction, setBusyAction] = useState("");
  const [error, setError] = useState("");
  const [inspectionModal, setInspectionModal] = useState(null);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState(null);

  const handleTypeChange = async (docId, newType) => {
    setBusyDocId(docId);
    setBusyAction("type");
    setError("");
    try {
      await updateDocumentType(docId, { documentType: newType });
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update document type."));
    } finally {
      setBusyDocId(null);
      setBusyAction("");
    }
  };

  const handleExtract = async (docId) => {
    setBusyDocId(docId);
    setBusyAction("extract");
    setError("");
    try {
      const result = await extractDocument(docId);
      if (onRefresh) await onRefresh();
      setInspectionModal({
        documentName:
          documents.find((d) => d._id === docId)?.documentName || "Document",
        extractions: [result.extraction],
        selectedIndex: 0,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "OCR / AI extraction failed."));
      if (onRefresh) await onRefresh();
    } finally {
      setBusyDocId(null);
      setBusyAction("");
    }
  };

  const handleInspect = async (doc) => {
    setBusyDocId(doc._id);
    setBusyAction("inspect");
    setError("");
    try {
      const res = await getDocumentExtractions(doc._id);
      setInspectionModal({
        documentName: doc.documentName,
        extractions: res.extractions || [],
        selectedIndex: 0,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load extraction records."));
    } finally {
      setBusyDocId(null);
      setBusyAction("");
    }
  };

  const handleDownload = async (doc) => {
    setBusyDocId(doc._id);
    setBusyAction("download");
    setError("");
    try {
      await downloadDocument(doc._id, doc.documentName);
    } catch (err) {
      setError(extractErrorMessage(err, "Download failed."));
    } finally {
      setBusyDocId(null);
      setBusyAction("");
    }
  };

  const handleDelete = async (doc) => {
    setBusyDocId(doc._id);
    setBusyAction("delete");
    setError("");
    try {
      await deleteDocument(doc._id);
      setConfirmDeleteDoc(null);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to delete document."));
    } finally {
      setBusyDocId(null);
      setBusyAction("");
    }
  };

  if (documents.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-10 text-center">
        <FileText size={24} strokeWidth={1.5} className="mx-auto text-[#94A3B8]" />
        <p className="mt-2.5 text-sm font-medium text-[#0F172A]">
          No documents uploaded for this property
        </p>
        <p className="mt-1 text-xs text-[#64748B]">
          Upload Sale Deeds, Encumbrance Certificates, or Khata/Khasra records
          to begin extraction.
        </p>
      </div>
    );
  }

  const activeExtraction =
    inspectionModal?.extractions?.[inspectionModal.selectedIndex] || null;

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
            <thead className="bg-[#F8FAFC] font-medium text-[#64748B]">
              <tr>
                {onToggleSelect && (
                  <th className="w-10 px-4 py-3">Select</th>
                )}
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">OCR Status</th>
                <th className="px-4 py-3">Processing</th>
                <th className="px-4 py-3">Uploaded</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {documents.map((doc) => {
                const isBusy = busyDocId === doc._id;
                return (
                  <tr key={doc._id} className="hover:bg-[#F8FAFC]">
                    {onToggleSelect && (
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedDocIds.includes(doc._id)}
                          onChange={() => onToggleSelect(doc._id)}
                          aria-label={`Select ${doc.documentName}`}
                          className="h-4 w-4 rounded border-[#D1D5DB] text-[#0F766E] focus:ring-[#0F766E]"
                        />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <p className="max-w-[220px] truncate font-medium text-[#0F172A]">
                        {doc.documentName}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {formatFileSize(doc.fileSize)}
                        {doc.pageCount ? ` • ${doc.pageCount} pg(s)` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={doc.documentType}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleTypeChange(doc._id, e.target.value)
                        }
                        className="rounded border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                      >
                        {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                          doc.ocrStatus
                        )}`}
                      >
                        {doc.ocrStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                          doc.processingStatus
                        )}`}
                      >
                        {doc.processingStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#64748B] tabular-nums">
                      {formatDate(doc.uploadedAt || doc.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleExtract(doc._id)}
                          className="inline-flex items-center gap-1 rounded border border-[#0F766E] bg-[#F0FDFA] px-2.5 py-1 text-[11px] font-medium text-[#0F766E] hover:bg-[#CCFBF1] disabled:opacity-60"
                        >
                          {isBusy && busyAction === "extract" ? (
                            <InlineSpinner size={12} />
                          ) : (
                            <Sparkles size={12} strokeWidth={1.6} />
                          )}
                          <span>
                            {isBusy && busyAction === "extract"
                              ? "Extracting..."
                              : "Extract"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleInspect(doc)}
                          title="Inspect extracted fields"
                          className="rounded border border-[#E5E7EB] bg-white p-1.5 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                        >
                          <Eye size={14} strokeWidth={1.5} />
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDownload(doc)}
                          title="Download document"
                          className="rounded border border-[#E5E7EB] bg-white p-1.5 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                        >
                          <Download size={14} strokeWidth={1.5} />
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteDoc(doc)}
                          title="Delete document"
                          className="rounded border border-[#E5E7EB] bg-white p-1.5 text-[#64748B] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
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

      {/* Extraction Versions Inspector Modal */}
      {inspectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Extraction History — {inspectionModal.documentName}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {inspectionModal.extractions.length} extraction version(s)
                  recorded
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectionModal(null)}
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {inspectionModal.extractions.length === 0 ? (
                <p className="text-sm text-[#475569]">
                  No extractions have been run for this document yet. Click{" "}
                  <strong>Extract</strong> to run OCR and AI field extraction.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {inspectionModal.extractions.map((ext, idx) => (
                      <button
                        key={ext._id}
                        type="button"
                        onClick={() =>
                          setInspectionModal((prev) => ({
                            ...prev,
                            selectedIndex: idx,
                          }))
                        }
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium tabular-nums ${
                          inspectionModal.selectedIndex === idx
                            ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                            : "border-[#E5E7EB] bg-white text-[#475569]"
                        }`}
                      >
                        Version {ext.extractionVersion} ({ext.status})
                      </button>
                    ))}
                  </div>

                  {activeExtraction && (
                    <div className="space-y-4 text-xs">
                      <div className="grid gap-3 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                        <div>
                          <span className="text-[#64748B]">AI Category:</span>{" "}
                          <span className="font-medium text-[#0F172A]">
                            {activeExtraction.documentCategory || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">Model:</span>{" "}
                          <span className="font-mono-id text-[#0F172A]">
                            {activeExtraction.aiModel || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">Owner Names:</span>{" "}
                          <span className="font-medium text-[#0F172A]">
                            {activeExtraction.ownerNames?.join(", ") || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">
                            Seller / Buyer:
                          </span>{" "}
                          <span className="font-medium text-[#0F172A]">
                            {[
                              activeExtraction.sellerNames?.join(", "),
                              activeExtraction.buyerNames?.join(", "),
                            ]
                              .filter(Boolean)
                              .join(" → ") || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">Survey / Plot:</span>{" "}
                          <span className="font-mono-id text-[#0F172A]">
                            {[
                              activeExtraction.surveyNumber,
                              activeExtraction.plotNumber,
                            ]
                              .filter(Boolean)
                              .join(" / ") || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">
                            Khata / Khasra / Khatian:
                          </span>{" "}
                          <span className="font-mono-id text-[#0F172A]">
                            {[
                              activeExtraction.khataNumber,
                              activeExtraction.khasraNumber,
                              activeExtraction.khatianNumber,
                            ]
                              .filter(Boolean)
                              .join(" / ") || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">Area:</span>{" "}
                          <span className="font-medium text-[#0F172A] tabular-nums">
                            {activeExtraction.propertyArea
                              ? `${activeExtraction.propertyArea} ${
                                  activeExtraction.areaUnit || ""
                                }`
                              : "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">
                            Registration No:
                          </span>{" "}
                          <span className="font-mono-id text-[#0F172A]">
                            {activeExtraction.registrationNumber || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">
                            Extracted At:
                          </span>{" "}
                          <span className="text-[#0F172A] tabular-nums">
                            {formatDateTime(activeExtraction.createdAt)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B]">
                            Issuing Authority:
                          </span>{" "}
                          <span className="text-[#0F172A]">
                            {activeExtraction.issuingAuthority || "—"}
                          </span>
                        </div>
                      </div>

                      {activeExtraction.rawText && (
                        <div>
                          <h4 className="mb-1.5 font-semibold text-[#0F172A]">
                            Extracted OCR Text
                          </h4>
                          <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3 font-mono-id text-[11px] leading-relaxed text-[#334155]">
                            {activeExtraction.rawText}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="w-full max-w-sm rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Delete Document?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              Remove <strong>{confirmDeleteDoc.documentName}</strong> from this
              property dossier and private storage?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteDoc(null)}
                className="rounded-md border border-[#D1D5DB] px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyDocId === confirmDeleteDoc._id}
                onClick={() => handleDelete(confirmDeleteDoc)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DC2626] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C]"
              >
                {busyDocId === confirmDeleteDoc._id && (
                  <InlineSpinner size={12} />
                )}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentList;
