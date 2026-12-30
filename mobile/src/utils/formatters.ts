import axios from "axios";
import { colors } from "../theme/tokens";
import { DOCUMENT_TYPE_OPTIONS } from "./constants";
import type { ApiFieldError, DocumentType } from "../types/models";

export interface BadgeTone {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}

export const formatDate = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatFileSize = (bytes?: number | null): string => {
  if (!bytes || Number.isNaN(Number(bytes))) return "—";
  const b = Number(bytes);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDocumentType = (
  type?: DocumentType | string | null
): string => {
  if (!type) return "Other";
  const found = DOCUMENT_TYPE_OPTIONS.find((item) => item.value === type);
  return found ? found.label : String(type).replace(/_/g, " ");
};

export const getRiskBadgeTone = (level?: string | null): BadgeTone => {
  switch (level) {
    case "LOW":
      return {
        backgroundColor: colors.lowBg,
        textColor: colors.lowText,
        borderColor: colors.lowBorder,
      };
    case "MODERATE":
    case "MEDIUM":
      return {
        backgroundColor: colors.moderateBg,
        textColor: colors.moderateText,
        borderColor: colors.moderateBorder,
      };
    case "HIGH":
      return {
        backgroundColor: colors.highBg,
        textColor: colors.highText,
        borderColor: colors.highBorder,
      };
    case "CRITICAL":
      return {
        backgroundColor: colors.criticalBg,
        textColor: colors.criticalText,
        borderColor: colors.criticalBorder,
      };
    default:
      return {
        backgroundColor: colors.surfaceMuted,
        textColor: colors.textSecondary,
        borderColor: colors.border,
      };
  }
};

export const getStatusBadgeTone = (status?: string | null): BadgeTone => {
  switch (status) {
    case "ANALYZED":
    case "COMPLETED":
    case "RESOLVED":
    case "READY":
    case "SUCCESS":
      return {
        backgroundColor: colors.lowBg,
        textColor: colors.lowText,
        borderColor: colors.lowBorder,
      };
    case "PROCESSING":
    case "UNDER_REVIEW":
      return {
        backgroundColor: colors.primarySoft,
        textColor: colors.primary,
        borderColor: colors.primaryBorder,
      };
    case "FAILED":
      return {
        backgroundColor: colors.highBg,
        textColor: colors.highText,
        borderColor: colors.highBorder,
      };
    case "ARCHIVED":
    case "DISMISSED":
      return {
        backgroundColor: colors.surfaceSubtle,
        textColor: colors.textMuted,
        borderColor: colors.border,
      };
    default:
      return {
        backgroundColor: colors.surfaceSubtle,
        textColor: colors.textSecondary,
        borderColor: colors.border,
      };
  }
};

export const extractErrorMessage = (
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  if (axios.isAxiosError(err)) {
    const serverMsg = (err.response?.data as { message?: string } | undefined)
      ?.message;
    if (serverMsg) return serverMsg;
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
};

export const extractFieldErrors = (err: unknown): Record<string, string> => {
  if (!axios.isAxiosError(err)) return {};
  const list = (err.response?.data as { errors?: ApiFieldError[] } | undefined)
    ?.errors;
  if (!Array.isArray(list)) return {};
  const map: Record<string, string> = {};
  for (const item of list) {
    if (item?.field && item?.message && !map[item.field]) {
      map[item.field] = item.message;
    }
  }
  return map;
};
