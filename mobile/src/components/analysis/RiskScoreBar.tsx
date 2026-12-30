import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Badge } from "../common/Badge";
import type { Analysis } from "../../types/models";
import { colors, radii, spacing, typography } from "../../theme/tokens";

const BAR_COLORS: Record<string, string> = {
  LOW: colors.lowText,
  MODERATE: "#D97706",
  HIGH: colors.highText,
  CRITICAL: colors.criticalText,
};

interface RiskScoreBarProps {
  analysis: Analysis;
}

export const RiskScoreBar: React.FC<RiskScoreBarProps> = ({ analysis }) => {
  const score = Math.min(100, Math.max(0, analysis.riskScore ?? 0));
  const level = analysis.riskLevel || "LOW";
  const barColor = BAR_COLORS[level] || colors.primary;

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>PROTOTYPE RISK INDICATOR SCORE</Text>

      <View style={styles.scoreRow}>
        <Text style={styles.score}>
          {score}
          <Text style={styles.scoreMax}> / 100</Text>
        </Text>
        <Badge label={`${level} RISK`} variant="risk" />
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${score}%`, backgroundColor: barColor },
          ]}
        />
      </View>

      <View style={styles.legendRow}>
        <Text style={styles.legend}>0–20 Low</Text>
        <Text style={styles.legend}>21–40 Mod</Text>
        <Text style={styles.legend}>41–70 High</Text>
        <Text style={styles.legend}>71–100 Crit</Text>
      </View>

      <View style={styles.countsGrid}>
        <CountBox
          label="Critical"
          value={analysis.criticalRiskCount || 0}
          color={colors.criticalText}
        />
        <CountBox
          label="High"
          value={analysis.highRiskCount || 0}
          color={colors.highText}
        />
        <CountBox
          label="Medium"
          value={analysis.mediumRiskCount || 0}
          color={colors.moderateText}
        />
        <CountBox
          label="Low"
          value={analysis.lowRiskCount || 0}
          color={colors.lowText}
        />
      </View>
    </View>
  );
};

const CountBox: React.FC<{ label: string; value: number; color: string }> = ({
  label,
  value,
  color,
}) => (
  <View style={styles.countBox}>
    <Text style={[styles.countValue, { color }]}>{value}</Text>
    <Text style={styles.countLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  score: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  scoreMax: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.regular,
    color: colors.textMuted,
  },
  track: {
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
    marginTop: spacing.md,
  },
  fill: {
    height: "100%",
    borderRadius: radii.full,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  legend: {
    fontSize: 10,
    color: colors.textMuted,
  },
  countsGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  countBox: {
    flex: 1,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  countValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  countLabel: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
});

export default RiskScoreBar;
