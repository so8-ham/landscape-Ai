import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { formatDateTime } from "../../utils/formatters";
import type { Extraction } from "../../types/models";
import { colors, radii, spacing, typography } from "../../theme/tokens";

interface ExtractionModalProps {
  visible: boolean;
  documentName: string;
  extractions: Extraction[];
  onClose: () => void;
}

export const ExtractionModal: React.FC<ExtractionModalProps> = ({
  visible,
  documentName,
  extractions,
  onClose,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = extractions[selectedIndex] || extractions[0] || null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={1}>
              {documentName}
            </Text>
            <Text style={styles.subtitle}>
              {extractions.length} extraction version(s)
            </Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {extractions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No extraction versions recorded yet. Tap Extract on the document
                card to run OCR and AI field extraction.
              </Text>
            </View>
          ) : (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.versionRow}
              >
                {extractions.map((ext, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <Pressable
                      key={ext._id}
                      onPress={() => setSelectedIndex(idx)}
                      style={[
                        styles.versionChip,
                        isActive && styles.versionChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.versionText,
                          isActive && styles.versionTextActive,
                        ]}
                      >
                        v{ext.extractionVersion} ({ext.status})
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {active ? (
                <View style={styles.detailsCard}>
                  <FieldRow
                    label="AI Category"
                    value={active.documentCategory || "—"}
                  />
                  <FieldRow
                    label="Owner Names"
                    value={active.ownerNames?.join(", ") || "—"}
                  />
                  <FieldRow
                    label="Seller → Buyer"
                    value={
                      [
                        active.sellerNames?.join(", "),
                        active.buyerNames?.join(", "),
                      ]
                        .filter(Boolean)
                        .join(" → ") || "—"
                    }
                  />
                  <FieldRow
                    label="Survey / Plot"
                    value={
                      [active.surveyNumber, active.plotNumber]
                        .filter(Boolean)
                        .join(" / ") || "—"
                    }
                    mono
                  />
                  <FieldRow
                    label="Khata / Khasra / Khatian"
                    value={
                      [
                        active.khataNumber,
                        active.khasraNumber,
                        active.khatianNumber,
                      ]
                        .filter(Boolean)
                        .join(" / ") || "—"
                    }
                    mono
                  />
                  <FieldRow
                    label="Property Area"
                    value={
                      active.propertyArea
                        ? `${active.propertyArea} ${active.areaUnit || ""}`.trim()
                        : "—"
                    }
                  />
                  <FieldRow
                    label="Registration No."
                    value={active.registrationNumber || "—"}
                    mono
                  />
                  <FieldRow
                    label="Issuing Authority"
                    value={active.issuingAuthority || "—"}
                  />
                  <FieldRow
                    label="AI Model"
                    value={active.aiModel || "—"}
                    mono
                  />
                  <FieldRow
                    label="Extracted At"
                    value={formatDateTime(active.createdAt)}
                  />
                </View>
              ) : null}

              {active?.errorMessage ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorTitle}>Extraction Error</Text>
                  <Text style={styles.errorText}>{active.errorMessage}</Text>
                </View>
              ) : null}

              {active?.rawText ? (
                <View style={styles.rawWrap}>
                  <Text style={styles.rawTitle}>Extracted OCR Text</Text>
                  <View style={styles.rawBox}>
                    <Text style={styles.rawText}>{active.rawText}</Text>
                  </View>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const FieldRow: React.FC<{ label: string; value: string; mono?: boolean }> = ({
  label,
  value,
  mono,
}) => (
  <View style={styles.fieldRow}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={[styles.fieldValue, mono && styles.mono]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerText: { flex: 1, marginRight: spacing.md },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  subtitle: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  versionRow: { gap: spacing.sm },
  versionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  versionChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  versionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  versionTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  detailsCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  fieldRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  fieldLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  fieldValue: {
    marginTop: 2,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  mono: { fontFamily: "monospace" },
  errorBox: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorTitle: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.highText,
  },
  errorText: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.highText,
  },
  rawWrap: { gap: spacing.xs },
  rawTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  rawBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  rawText: {
    fontSize: typography.fontSize.xs,
    lineHeight: 18,
    color: colors.textSecondary,
    fontFamily: "monospace",
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

export default ExtractionModal;
