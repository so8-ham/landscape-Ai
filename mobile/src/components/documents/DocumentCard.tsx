import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CheckSquare,
  Download,
  Eye,
  FileText,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react-native";
import { Badge } from "../common/Badge";
import {
  formatDate,
  formatDocumentType,
  formatFileSize,
} from "../../utils/formatters";
import type { DocumentRecord } from "../../types/models";
import { colors, radii, spacing, typography } from "../../theme/tokens";

interface DocumentCardProps {
  document: DocumentRecord;
  selected?: boolean;
  busyAction?: string | null;
  onToggleSelect?: (id: string) => void;
  onExtract: (doc: DocumentRecord) => void;
  onInspect: (doc: DocumentRecord) => void;
  onDownload: (doc: DocumentRecord) => void;
  onDelete: (doc: DocumentRecord) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document: doc,
  selected = false,
  busyAction = null,
  onToggleSelect,
  onExtract,
  onInspect,
  onDownload,
  onDelete,
}) => {
  const isBusy = Boolean(busyAction);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {onToggleSelect ? (
          <Pressable
            onPress={() => onToggleSelect(doc._id)}
            style={styles.checkbox}
            accessibilityLabel={`Select ${doc.documentName}`}
          >
            {selected ? (
              <CheckSquare size={20} color={colors.primary} />
            ) : (
              <Square size={20} color={colors.textSubtle} />
            )}
          </Pressable>
        ) : (
          <View style={styles.iconBox}>
            <FileText size={18} color={colors.primary} />
          </View>
        )}

        <View style={styles.metaWrap}>
          <Text style={styles.name} numberOfLines={2}>
            {doc.documentName}
          </Text>
          <Text style={styles.sub}>
            {formatDocumentType(doc.documentType)} •{" "}
            {formatFileSize(doc.fileSize)}
            {doc.pageCount ? ` • ${doc.pageCount} pg(s)` : ""}
          </Text>
          <Text style={styles.date}>
            Uploaded {formatDate(doc.uploadedAt || doc.createdAt)}
          </Text>
        </View>
      </View>

      <View style={styles.badgeRow}>
        <Badge label={`OCR: ${doc.ocrStatus}`} variant="status" />
        <Badge label={doc.processingStatus} variant="status" />
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          disabled={isBusy}
          onPress={() => onExtract(doc)}
          style={[styles.extractBtn, isBusy && styles.disabled]}
        >
          {busyAction === "extract" ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Sparkles size={14} color={colors.primary} />
          )}
          <Text style={styles.extractText}>
            {busyAction === "extract" ? "Extracting..." : "Extract"}
          </Text>
        </Pressable>

        <View style={styles.iconActions}>
          <Pressable
            disabled={isBusy}
            onPress={() => onInspect(doc)}
            style={styles.iconBtn}
            accessibilityLabel="Inspect extraction"
          >
            <Eye size={16} color={colors.textSecondary} />
          </Pressable>
          <Pressable
            disabled={isBusy}
            onPress={() => onDownload(doc)}
            style={styles.iconBtn}
            accessibilityLabel="Open signed document"
          >
            {busyAction === "download" ? (
              <ActivityIndicator size="small" color={colors.textSecondary} />
            ) : (
              <Download size={16} color={colors.textSecondary} />
            )}
          </Pressable>
          <Pressable
            disabled={isBusy}
            onPress={() => onDelete(doc)}
            style={[styles.iconBtn, styles.deleteBtn]}
            accessibilityLabel="Delete document"
          >
            <Trash2 size={16} color={colors.highText} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  checkbox: { paddingTop: 2, paddingRight: 2 },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  metaWrap: { flex: 1 },
  name: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  sub: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  date: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: spacing.sm,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
  },
  extractBtn: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
  },
  extractText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  iconActions: {
    flexDirection: "row",
    gap: 6,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
  },
  disabled: { opacity: 0.6 },
});

export default DocumentCard;
