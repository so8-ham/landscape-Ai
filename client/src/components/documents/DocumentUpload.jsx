import { useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { uploadPropertyDocuments } from "../../services/documentService.js";
import {
  DOCUMENT_TYPE_OPTIONS,
  extractErrorMessage,
  formatFileSize,
} from "../../utils/formatDate.js";
import { InlineSpinner } from "../common/Loader.jsx";

const ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const DocumentUpload = ({ propertyId, onUploaded }) => {
  const fileInputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [documentType, setDocumentType] = useState("SALE_DEED");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const addFiles = (fileList) => {
    setError("");
    setSuccessMsg("");
    const incoming = Array.from(fileList || []);
    const valid = [];

    for (const f of incoming) {
      if (!ACCEPTED_MIME_TYPES.includes(f.type)) {
        setError(
          `'${f.name}' is not supported. Upload PDF, JPG, JPEG, or PNG files only.`
        );
        continue;
      }
      if (f.size > MAX_SIZE_BYTES) {
        setError(`'${f.name}' exceeds the 10 MB file size limit.`);
        continue;
      }
      valid.push(f);
    }

    if (valid.length > 0) {
      setSelectedFiles((prev) => [...prev, ...valid].slice(0, 10));
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setProgress(0);
    setError("");
    setSuccessMsg("");

    try {
      const uploadedDocs = await uploadPropertyDocuments(
        propertyId,
        selectedFiles,
        documentType,
        (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        }
      );
      setSelectedFiles([]);
      setSuccessMsg(
        `${uploadedDocs.length} document(s) uploaded securely.`
      );
      if (onUploaded) onUploaded(uploadedDocs);
    } catch (err) {
      setError(extractErrorMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#111111]">
            Upload Legal & Revenue Documents
          </h3>
          <p className="mt-0.5 text-xs text-[#666666]">
            Accepted: PDF, JPG, JPEG, PNG (up to 10 MB per file). Files are
            stored privately.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
            Document Type
          </label>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="min-h-[42px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-3.5 py-2 text-xs font-semibold text-[#111111] focus:border-[#438D93] focus:bg-white focus:outline-none"
          >
            {DOCUMENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            fileInputRef.current?.click();
          }
        }}
        className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging
            ? "border-[#438D93] bg-[#EAF4F4]"
            : "border-[#D8D0C5] bg-[#FAF7F2]/70 hover:border-[#438D93]"
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
          <UploadCloud size={22} strokeWidth={1.8} />
        </span>
        <p className="mt-3 text-sm font-bold text-[#111111]">
          Drop documents here, or click to browse
        </p>
        <p className="mt-1 text-xs text-[#666666]">
          Up to 10 files per batch • Content signature verified on upload
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
          className="hidden"
        />
      </div>

      {error && (
        <div className="mt-3 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mt-3 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs text-[#15803D]">
          {successMsg}
        </div>
      )}

      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="divide-y divide-[#E5E7EB] rounded-md border border-[#E5E7EB]">
            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    size={15}
                    strokeWidth={1.6}
                    className="shrink-0 text-[#64748B]"
                  />
                  <span className="truncate font-medium text-[#0F172A]">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-[#64748B] tabular-nums">
                    {formatFileSize(file.size)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  aria-label="Remove staged file"
                  className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#DC2626]"
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>

          {uploading && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full bg-[#0F766E] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={uploading}
              onClick={handleUpload}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
            >
              {uploading && <InlineSpinner size={14} />}
              <span>
                {uploading
                  ? `Uploading (${progress}%)...`
                  : `Upload ${selectedFiles.length} File(s)`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;
