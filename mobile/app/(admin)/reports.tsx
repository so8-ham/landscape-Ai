import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  downloadAdminReportPdf,
  getAdminReports,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, touchTarget, typography } from "../../src/theme/tokens";

const REPORT_STATUSES = ["", "READY", "FAILED", "PENDING"];

interface AdminReportRow {
  _id: string;
  reportNumber: string;
  analysisNumber: string;
  reportStatus: string;
  analysisStatus: string;
  riskScore: number | null;
  riskLevel: string | null;
  totalFindings: number;
  totalDocuments: number;
  errorMessage: string | null;
  property: { _id: string; propertyName: string; state: string; district: string } | null;
  user: { _id: string; name: string; email: string } | null;
  generatedAt: string;
}

export default function AdminReportsScreen() {
  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminReports({ search, status, limit: 40 });
      setReports(res.reports || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load reports."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleDownload = async (report: AdminReportRow) => {
    setDownloadingId(report._id);
    try {
      await downloadAdminReportPdf(report._id, report.analysisNumber);
    } catch (err) {
      Alert.alert("Download Failed", extractErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <ScreenLoader label="Loading reports..." />;

  return (
    <FlatList
      style={styles.screen}
      data={reports}
      keyExtractor={(item) => item._id}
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
      ListHeaderComponent={
        <View style={styles.header}>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search by report number or property..."
            placeholderTextColor={colors.textSubtle}
            returnKeyType="search"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {REPORT_STATUSES.map((s) => (
              <Pressable
                key={s || "ALL"}
                onPress={() => setStatus(s)}
                style={[styles.chip, status === s && styles.chipActive]}
              >
                <Text style={[styles.chipText, status === s && styles.chipTextActive]}>
                  {s || "ALL"}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item: r }) => (
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.mono}>{r.reportNumber || r.analysisNumber}</Text>
            <Badge label={r.reportStatus || r.analysisStatus} variant="status" />
          </View>

          <Text style={styles.title}>
            {r.property?.propertyName || "Property Dossier"}
          </Text>
          <Text style={styles.sub}>
            {r.user?.name || "User"} • {r.property ? `${r.property.district}, ${r.property.state}` : "—"}
          </Text>
          <Text style={styles.meta}>
            Docs: {r.totalDocuments} • Findings: {r.totalFindings} •{" "}
            {formatDateTime(r.generatedAt)}
          </Text>

          {r.riskLevel ? (
            <View style={styles.riskRow}>
              <Badge
                label={`${r.riskScore ?? "—"}/100 ${r.riskLevel}`}
                variant="risk"
              />
            </View>
          ) : null}

          {r.errorMessage ? (
            <Text style={styles.errBox}>{r.errorMessage}</Text>
          ) : null}

          {r.reportStatus === "READY" || r.analysisStatus === "COMPLETED" ? (
            <Pressable
              onPress={() => handleDownload(r)}
              disabled={downloadingId === r._id}
              style={[
                styles.downloadBtn,
                downloadingId === r._id && styles.disabledBtn,
              ]}
            >
              <Text style={styles.downloadText}>
                {downloadingId === r._id ? "Preparing PDF..." : "Download PDF"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No reports found.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
  header: { gap: spacing.sm, marginBottom: spacing.sm },
  searchInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    minHeight: touchTarget.minHeight,
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
  },
  chipRow: { gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { fontSize: typography.fontSize.xs, color: colors.textSecondary, fontWeight: "500" },
  chipTextActive: { color: colors.primary, fontWeight: "600" },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 6,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm },
  mono: { fontSize: typography.fontSize.sm, fontFamily: "monospace", fontWeight: "600", color: colors.textPrimary },
  title: { fontSize: typography.fontSize.base, fontWeight: "600", color: colors.textPrimary },
  sub: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  meta: { fontSize: typography.fontSize.xs, color: colors.textMuted, fontVariant: ["tabular-nums"] },
  riskRow: { alignSelf: "flex-start" },
  errBox: {
    fontSize: typography.fontSize.xs,
    color: colors.highText,
    backgroundColor: colors.highBg,
    padding: spacing.sm,
    borderRadius: radii.sm,
  },
  downloadBtn: {
    alignSelf: "flex-start",
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    marginTop: 2,
  },
  downloadText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.white },
  disabledBtn: { opacity: 0.6 },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
