import { X } from "lucide-react";
import { InlineSpinner } from "../common/Loader.jsx";

export const AdminToast = ({ toast, onDismiss }) => {
  if (!toast?.text) return null;
  const isError = toast.type === "error";
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-xs font-medium shadow-sm ${
        isError
          ? "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
          : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
      }`}
    >
      <span className="flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded p-0.5 hover:bg-black/5"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
};

export const AdminPagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#475569]">
      <span className="tabular-nums">
        Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
        records)
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          className="rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 font-medium hover:bg-[#F8FAFC] disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          className="rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 font-medium hover:bg-[#F8FAFC] disabled:opacity-50"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
      <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
        {message && (
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
            {message}
          </p>
        )}
        {children && <div className="mt-3">{children}</div>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-md border border-[#D1D5DB] px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-60 ${
              danger
                ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                : "bg-[#0F766E] hover:bg-[#115E59]"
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
