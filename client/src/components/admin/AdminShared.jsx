import { X } from "lucide-react";
import { InlineSpinner } from "../common/Loader.jsx";

export const AdminToast = ({ toast, onDismiss }) => {
  if (!toast?.text) return null;
  const isError = toast.type === "error";
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-xs font-medium shadow-md ${
        isError
          ? "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
          : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
      }`}
    >
      <span className="flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-full p-0.5 hover:bg-black/5"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
};

export const AdminPagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAE2] pt-4 text-xs text-[#555555]">
      <span className="tabular-nums">
        Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
        records)
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          className="rounded-full border border-[#D8D0C5] bg-white px-4 py-1.5 font-medium text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          className="rounded-full border border-[#D8D0C5] bg-white px-4 py-1.5 font-medium text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-lg">
        <h3 className="text-base font-bold text-[#111111]">{title}</h3>
        {message && (
          <p className="mt-1.5 text-xs leading-relaxed text-[#555555]">
            {message}
          </p>
        )}
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-full border border-[#D8D0C5] bg-white px-5 py-2 text-xs font-medium text-[#444444] hover:border-[#111111] hover:text-[#111111]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white disabled:opacity-60 ${
              danger
                ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                : "bg-[#111111] hover:bg-[#2A2A2A]"
            }`}
          >
            {busy && <InlineSpinner size={12} />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
