import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  getAdminAnalyses,
  retryAdminAnalysis,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { Analysis } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

const STATUSES = ["", "PENDING", "PROCESSING", "COMPLETED", "FAILED"];

export default function AdminAnalysesScreen() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminAnalyses({ analysisStatus: status, limit: 40 });
      setAnalyses(res.analyses || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load analyses."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [status]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRetry = async (a: Analysis) => {
    try {
      await retryAdminAnalysis(a._id, "Admin mobile retry");
      Alert.alert("Success", "Analysis retried and completed.");
      await loadData();
    } catch (err) {
      Alert.alert("Retry Failed", extractErrorMessage(err));
      await loadData();
    }
  };

  if (loading) return <ScreenLoader label="Loading analyses..." />;

  return (
    <FlatList
      style={styles.screen}
      data={analyses}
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
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {STATUSES.map((s) => (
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
      renderItem={({ item: a }) => {
        const propName =
          a.propertyId && typeof a.propertyId === "object"
            ? a.propertyId.propertyName
            : "Property";
        return (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.mono}>{a.analysisNumber}</Text>
              <Badge
                label={
                  a.riskLevel ? `${a.riskScore}/100 ${a.riskLevel}` : a.analysisStatus
                }
                variant={a.riskLevel ? "risk" : "status"}
              />
            </View>
            <Text style={styles.sub}>
              {propName} • {formatDateTime(a.startedAt || a.createdAt)}
            </Text>
            {a.durationMs !== null && a.durationMs !== undefined ? (
              <Text style={styles.meta}>
                Duration: {(a.durationMs / 1000).toFixed(1)}s
              </Text>
            ) : null}
            {a.errorMessage ? (
              <Text style={styles.errBox}>{a.errorMessage}</Text>
            ) : null}
            {a.analysisStatus === "FAILED" || a.analysisStatus === "PENDING" ? (
              <Pressable onPress={() => handleRetry(a)} style={styles.retryBtn}>
                <Text style={styles.retryText}>Retry Analysis</Text>
              </Pressable>
            ) : null}
          </View>
        );
      }}
      ListEmptyComponent={<Text style={styles.empty}>No analyses found.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
  header: { gap: spacing.sm, marginBottom: spacing.sm },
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
  sub: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  meta: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  errBox: { fontSize: typography.fontSize.xs, color: colors.highText, backgroundColor: colors.highBg, padding: 8, borderRadius: radii.sm },
  retryBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  retryText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.primary },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
