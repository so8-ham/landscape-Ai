import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getAdminSystemHealth } from "../../src/services/adminService";
import {
  extractErrorMessage,
  formatDateTime,
  formatFileSize,
} from "../../src/utils/formatters";
import type { AdminSystemHealth } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

const formatUptime = (seconds?: number | null) => {
  if (!seconds && seconds !== 0) return "Unavailable";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
};

export default function AdminSystemScreen() {
  const [system, setSystem] = useState<AdminSystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const data = await getAdminSystemHealth();
      setSystem(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load system health."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) return <ScreenLoader label="Checking system health..." />;

  return (
    <ScrollView
      style={styles.screen}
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
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {system ? (
        <>
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Backend API</Text>
              <Badge
                label={system.backendStatus.toUpperCase()}
                variant="status"
              />
            </View>
            <InfoRow label="Environment" value={system.environment} mono />
            <InfoRow label="Uptime" value={formatUptime(system.uptimeSeconds)} mono />
            <InfoRow label="Checked At" value={formatDateTime(system.timestamp)} />
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>MongoDB Database</Text>
              <Badge
                label={system.database.connected ? "SUCCESS" : "FAILED"}
                variant="status"
              />
            </View>
            <InfoRow label="Status" value={system.database.status} />
            <InfoRow label="Database" value={system.database.database || "Unavailable"} mono />
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Cloudinary Storage</Text>
              <Badge
                label={
                  system.cloudinary.configured && system.cloudinary.reachable
                    ? "READY"
                    : "FAILED"
                }
                variant="status"
              />
            </View>
            <InfoRow
              label="Configured"
              value={system.cloudinary.configured ? "Yes" : "No"}
            />
            <InfoRow
              label="Reachable"
              value={system.cloudinary.reachable ? "Yes" : "No"}
            />
            <InfoRow label="Detail" value={system.cloudinary.message || "—"} />
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>AI Extraction Provider</Text>
              <Badge
                label={system.ai.configured ? "READY" : "FAILED"}
                variant="status"
              />
            </View>
            <InfoRow label="Provider" value={system.ai.provider} />
            <InfoRow label="Model" value={system.ai.model} mono />
            <InfoRow
              label="API Key"
              value={system.ai.configured ? "Configured" : "Missing"}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Storage Usage</Text>
            <InfoRow
              label="Total Files"
              value={String(system.storageUsage.totalFiles)}
              mono
            />
            <InfoRow
              label="Total Size"
              value={formatFileSize(system.storageUsage.totalBytes)}
              mono
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Error Metrics</Text>
            <InfoRow
              label="4xx Client Errors"
              value={String(system.errorMetrics.total4xxErrors)}
              mono
            />
            <InfoRow
              label="5xx Server Errors"
              value={String(system.errorMetrics.total5xxErrors)}
              mono
            />
            <InfoRow
              label="Last Error"
              value={
                system.errorMetrics.lastErrorAt
                  ? formatDateTime(system.errorMetrics.lastErrorAt)
                  : "None recorded"
              }
            />
          </View>
        </>
      ) : (
        <Text style={styles.empty}>System metrics are currently unavailable.</Text>
      )}
    </ScrollView>
  );
}

function InfoRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, mono && styles.mono]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  infoLabel: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  infoValue: {
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
    fontWeight: "500",
    flexShrink: 1,
    textAlign: "right",
  },
  mono: { fontFamily: "monospace", fontVariant: ["tabular-nums"] },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
