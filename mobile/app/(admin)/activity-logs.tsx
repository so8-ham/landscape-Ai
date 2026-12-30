import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { getAdminActivityLogs } from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { AdminActivityLog } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, touchTarget, typography } from "../../src/theme/tokens";

const OUTCOMES = ["", "SUCCESS", "FAILED"];

export default function AdminActivityLogsScreen() {
  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [search, setSearch] = useState("");
  const [outcome, setOutcome] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminActivityLogs({ search, outcome, limit: 50 });
      setLogs(res.logs || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load activity logs."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, outcome]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) return <ScreenLoader label="Loading activity logs..." />;

  return (
    <FlatList
      style={styles.screen}
      data={logs}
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
            placeholder="Search by action, target, or reason..."
            placeholderTextColor={colors.textSubtle}
            returnKeyType="search"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {OUTCOMES.map((o) => (
              <Pressable
                key={o || "ALL"}
                onPress={() => setOutcome(o)}
                style={[styles.chip, outcome === o && styles.chipActive]}
              >
                <Text style={[styles.chipText, outcome === o && styles.chipTextActive]}>
                  {o || "ALL"}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item: log }) => {
        const actor =
          log.adminId && typeof log.adminId === "object"
            ? `${log.adminId.name} (${log.adminId.role})`
            : "Administrator";
        return (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.action}>{log.actionType}</Text>
              <Badge label={log.outcome} variant="status" />
            </View>
            <Text style={styles.sub}>
              {actor} • Target: <Text style={styles.mono}>{log.targetType}</Text>
              {log.targetId ? ` (${log.targetId})` : ""}
            </Text>
            {log.reason ? (
              <Text style={styles.reason}>Note: {log.reason}</Text>
            ) : null}
            <Text style={styles.meta}>{formatDateTime(log.createdAt)}</Text>
          </View>
        );
      }}
      ListEmptyComponent={<Text style={styles.empty}>No activity logs recorded.</Text>}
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
    gap: 5,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm },
  action: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    fontWeight: "600",
    color: colors.textPrimary,
    flexShrink: 1,
  },
  sub: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  mono: { fontFamily: "monospace" },
  reason: { fontSize: typography.fontSize.xs, color: colors.textPrimary, backgroundColor: colors.surfaceSubtle, padding: 6, borderRadius: radii.sm },
  meta: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
