import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { CheckCircle2, FileText } from "lucide-react-native";
import {
  getAnalysisById,
  getAnalysisFindings,
  prepareReport,
} from "../../src/services/analysisService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { Analysis, Finding, FindingSeverity } from "../../src/types/models";
import { RiskScoreBar } from "../../src/components/analysis/RiskScoreBar";
import { RiskFindingCard } from "../../src/components/analysis/RiskFindingCard";
import { DisclaimerBanner } from "../../src/components/common/DisclaimerBanner";
import { ScreenLoader } from "../../src/components/common/Loader";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

const SEVERITY_FILTERS: Array<FindingSeverity | "ALL"> = [
  "ALL",
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [filter, setFilter] = useState<FindingSeverity | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const [analysisRes, findingsRes] = await Promise.all([
        getAnalysisById(id),
        getAnalysisFindings(id),
      ]);
      setAnalysis(analysisRes.analysis);
      setFindings(findingsRes.findings || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load analysis."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleOpenReport = async () => {
    if (!id) return;
    setPreparing(true);
    setError("");
    try {
      await prepareReport(id);
      router.push({ pathname: "/reports/[id]", params: { id } });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to prepare report."));
    } finally {
      setPreparing(false);
    }
  };

  if (loading) return <ScreenLoader label="Loading audit results..." />;

  if (!analysis) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || "Analysis not found."}</Text>
      </View>
    );
  }

  const filtered =
    filter === "ALL" ? findings : findings.filter((f) => f.severity === filter);

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: analysis.analysisNumber }} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadData();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.metaHeader}>
          <Text style={styles.heading}>Due Diligence Audit</Text>
          <Text style={styles.sub}>
            {analysis.totalDocuments} document(s) • Completed{" "}
            {formatDateTime(analysis.completedAt || analysis.updatedAt)}
          </Text>
        </View>

        {analysis.analysisStatus === "COMPLETED" ? (
          <Pressable
            disabled={preparing}
            onPress={handleOpenReport}
            style={[styles.reportBtn, preparing && styles.disabled]}
          >
            {preparing ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <FileText size={16} color={colors.white} />
            )}
            <Text style={styles.reportBtnText}>
              {preparing ? "Preparing Report..." : "Preview & Download PDF Report"}
            </Text>
          </Pressable>
        ) : null}

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <RiskScoreBar analysis={analysis} />

        {analysis.comparisonSummary ? (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Cross-Document Summary</Text>
            <Text style={styles.summaryBody}>{analysis.comparisonSummary}</Text>
          </View>
        ) : null}

        {analysis.aiSummary ? (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>AI Explanation</Text>
            <Text style={styles.summaryBody}>{analysis.aiSummary}</Text>
          </View>
        ) : null}

        {Array.isArray(analysis.recommendations) &&
        analysis.recommendations.length > 0 ? (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Suggested Next Steps</Text>
            {analysis.recommendations.map((rec, idx) => (
              <View key={idx} style={styles.recRow}>
                <CheckCircle2 size={14} color={colors.primary} style={styles.recIcon} />
                <Text style={styles.recText}>{rec}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Risk Indicators ({filtered.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {SEVERITY_FILTERS.map((sev) => {
              const active = filter === sev;
              return (
                <Pressable
                  key={sev}
                  onPress={() => setFilter(sev)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {sev}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <CheckCircle2 size={24} color={colors.lowText} />
            <Text style={styles.emptyTitle}>No findings in this filter</Text>
            <Text style={styles.emptySub}>
              {findings.length === 0
                ? "No discrepancies detected by automated checks."
                : "Select ALL to view every finding."}
            </Text>
          </View>
        ) : (
          filtered.map((finding, idx) => (
            <RiskFindingCard
              key={finding._id}
              finding={finding}
              defaultExpanded={idx < 2}
            />
          ))
        )}

        <DisclaimerBanner />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  metaHeader: { gap: 2 },
  heading: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  sub: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  reportBtn: {
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  reportBtnText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  disabled: { opacity: 0.65 },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  summaryTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  summaryBody: {
    fontSize: typography.fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  recRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
  },
  recIcon: { marginTop: 2 },
  recText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  sectionHeader: { gap: spacing.sm, marginTop: spacing.xs },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  chipRow: { gap: spacing.sm },
  chip: {
    minHeight: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  chipText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  emptySub: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
});
