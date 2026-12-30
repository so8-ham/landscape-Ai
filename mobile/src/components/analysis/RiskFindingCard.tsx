import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown, ChevronUp, FileText } from "lucide-react-native";
import { Badge } from "../common/Badge";
import type { Finding } from "../../types/models";
import { colors, radii, spacing, typography } from "../../theme/tokens";

interface RiskFindingCardProps {
  finding: Finding;
  defaultExpanded?: boolean;
}

export const RiskFindingCard: React.FC<RiskFindingCardProps> = ({
  finding,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <View style={styles.metaRow}>
            <Badge label={finding.severity} variant="risk" />
            <Text style={styles.category}>{finding.category}</Text>
            <Text style={styles.pts}>+{finding.scoreContribution ?? 0} pts</Text>
          </View>
          <Text style={styles.title}>{finding.title}</Text>
        </View>
        {expanded ? (
          <ChevronUp size={18} color={colors.textMuted} />
        ) : (
          <ChevronDown size={18} color={colors.textMuted} />
        )}
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <Text style={styles.typeCode}>{finding.findingType}</Text>
          <Text style={styles.description}>{finding.description}</Text>

          {finding.expectedValue || finding.detectedValue ? (
            <View style={styles.diffGrid}>
              <View style={styles.expectedBox}>
                <Text style={styles.diffLabel}>Expected / Reference</Text>
                <Text style={styles.diffVal}>
                  {finding.expectedValue || "—"}
                </Text>
              </View>
              <View style={styles.detectedBox}>
                <Text style={styles.detectedLabel}>Detected / Conflict</Text>
                <Text style={styles.detectedVal}>
                  {finding.detectedValue || "—"}
                </Text>
              </View>
            </View>
          ) : null}

          {Array.isArray(finding.evidence) && finding.evidence.length > 0 ? (
            <View style={styles.evidenceSection}>
              <Text style={styles.sectionEyebrow}>SUPPORTING EVIDENCE</Text>
              {finding.evidence.map((ev, idx) => {
                const docName =
                  ev.documentId && typeof ev.documentId === "object"
                    ? ev.documentId.documentName
                    : "Uploaded Document";
                return (
                  <View key={idx} style={styles.evidenceCard}>
                    <View style={styles.evidenceMeta}>
                      <FileText size={13} color={colors.textMuted} />
                      <Text style={styles.evidenceDoc} numberOfLines={1}>
                        {docName} • Page {ev.pageNumber || 1}
                      </Text>
                    </View>
                    {ev.textSnippet ? (
                      <Text style={styles.snippet}>"{ev.textSnippet}"</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}

          {finding.recommendation ? (
            <View style={styles.recBox}>
              <Text style={styles.recLabel}>Recommended Verification Step</Text>
              <Text style={styles.recText}>{finding.recommendation}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerLeft: { flex: 1, gap: 6 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  category: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    fontWeight: typography.fontWeight.medium,
  },
  pts: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
    fontFamily: "monospace",
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  body: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  typeCode: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    color: colors.textMuted,
  },
  description: {
    fontSize: typography.fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  diffGrid: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  expectedBox: {
    flex: 1,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  detectedBox: {
    flex: 1,
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  diffLabel: { fontSize: 10, color: colors.textMuted, fontWeight: "500" },
  diffVal: {
    marginTop: 3,
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    color: colors.textPrimary,
    fontWeight: "600",
  },
  detectedLabel: { fontSize: 10, color: colors.criticalText, fontWeight: "500" },
  detectedVal: {
    marginTop: 3,
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    color: colors.criticalText,
    fontWeight: "600",
  },
  evidenceSection: { gap: spacing.xs },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  evidenceCard: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: 4,
  },
  evidenceMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  evidenceDoc: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium,
  },
  snippet: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    color: colors.textSecondary,
    lineHeight: 16,
  },
  recBox: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryTint,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  recLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  recText: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.primaryPressed,
    lineHeight: 18,
  },
});

export default RiskFindingCard;
