import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Activity,
  AlertTriangle,
  Building2,
  Cpu,
  FileBarChart,
  FileText,
  History,
  LogOut,
  Settings,
  Users,
} from "lucide-react-native";
import { useAuth } from "../../src/hooks/useAuth";
import {
  getAdminDashboardCharts,
  getAdminDashboardStats,
  getAdminRecentActivity,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { AdminActivityLog, AdminStats } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

const MODULES = [
  { label: "Users", route: "/(admin)/users" as const, icon: Users },
  { label: "Properties", route: "/(admin)/properties" as const, icon: Building2 },
  { label: "Documents", route: "/(admin)/documents" as const, icon: FileText },
  { label: "Analyses", route: "/(admin)/analyses" as const, icon: Cpu },
  { label: "Findings", route: "/(admin)/findings" as const, icon: AlertTriangle },
  { label: "Reports", route: "/(admin)/reports" as const, icon: FileBarChart },
  { label: "System", route: "/(admin)/system" as const, icon: Activity },
  { label: "Logs", route: "/(admin)/activity-logs" as const, icon: History },
  { label: "Settings", route: "/(admin)/settings" as const, icon: Settings },
];

const SEV_COLORS: Record<string, string> = {
  CRITICAL: colors.criticalText,
  HIGH: colors.highText,
  MEDIUM: "#D97706",
  LOW: colors.lowText,
};

export default function AdminDashboardScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [severityDist, setSeverityDist] = useState<
    Array<{ severity: string; count: number }>
  >([]);
  const [recentLogs, setRecentLogs] = useState<AdminActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [s, c, r] = await Promise.all([
        getAdminDashboardStats(),
        getAdminDashboardCharts(),
        getAdminRecentActivity(),
      ]);
      setStats(s);
      setSeverityDist(c.findingSeverityDistribution || []);
      setRecentLogs(r.recentAdminLogs || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load admin telemetry."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleLogout = async () => {
    await logout({ isAdminLogout: true });
    router.replace("/(auth)/admin-login");
  };

  if (loading) return <ScreenLoader label="Loading admin console..." />;

  const statItems = [
    { label: "Total Users", value: stats?.totalUsers ?? 0 },
    { label: "Individual", value: stats?.individualUsers ?? 0 },
    { label: "Business", value: stats?.businessUsers ?? 0 },
    { label: "Properties", value: stats?.totalProperties ?? 0 },
    { label: "Documents", value: stats?.totalDocuments ?? 0 },
    { label: "Total Analyses", value: stats?.totalAnalyses ?? 0 },
    { label: "Completed", value: stats?.completedAnalyses ?? 0 },
    { label: "Processing", value: stats?.processingAnalyses ?? 0 },
    { label: "Failed", value: stats?.failedAnalyses ?? 0 },
    { label: "Total Findings", value: stats?.totalFindings ?? 0 },
  ];

  const totalSev = severityDist.reduce((acc, item) => acc + item.count, 0);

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
      {/* Admin Banner */}
      <View style={styles.identityCard}>
        <View style={styles.identityLeft}>
          <Text style={styles.welcome}>Signed in as {user?.name}</Text>
          <Text style={styles.sub}>{user?.email}</Text>
        </View>
        <Badge label={user?.role || "ADMIN"} variant="status" />
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* 10 Metrics Grid */}
      <Text style={styles.sectionTitle}>Platform Overview</Text>
      <View style={styles.statsGrid}>
        {statItems.map((item) => (
          <View key={item.label} style={styles.statCard}>
            <Text style={styles.statLabel}>{item.label}</Text>
            <Text style={styles.statValue}>{item.value}</Text>
          </View>
        ))}
      </View>

      {/* Severity Distribution */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Finding Severity Distribution</Text>
        {totalSev === 0 ? (
          <Text style={styles.muted}>No findings recorded yet.</Text>
        ) : (
          severityDist.map((item) => {
            const pct = Math.round((item.count / totalSev) * 100);
            return (
              <View key={item.severity} style={styles.barItem}>
                <View style={styles.barLabelRow}>
                  <Text style={styles.barLabel}>{item.severity}</Text>
                  <Text style={styles.barCount}>
                    {item.count} ({pct}%)
                  </Text>
                </View>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${pct}%`,
                        backgroundColor: SEV_COLORS[item.severity] || colors.primary,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Module Navigation Grid */}
      <Text style={styles.sectionTitle}>Management Modules</Text>
      <View style={styles.moduleGrid}>
        {MODULES.map(({ label, route, icon: Icon }) => (
          <Pressable
            key={route}
            onPress={() => router.push(route)}
            style={({ pressed }) => [
              styles.moduleCard,
              pressed && styles.moduleCardPressed,
            ]}
          >
            <Icon size={20} color={colors.primary} />
            <Text style={styles.moduleLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Recent Logs */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          <Pressable onPress={() => router.push("/(admin)/activity-logs")}>
            <Text style={styles.link}>View all</Text>
          </Pressable>
        </View>
        {recentLogs.length === 0 ? (
          <Text style={styles.muted}>No activity logs recorded yet.</Text>
        ) : (
          recentLogs.slice(0, 5).map((log) => (
            <View key={log._id} style={styles.logRow}>
              <View style={styles.flex}>
                <Text style={styles.logAction}>{log.actionType}</Text>
                <Text style={styles.logMeta}>
                  {log.targetType} • {formatDateTime(log.createdAt)}
                </Text>
              </View>
              <Badge label={log.outcome} variant="status" />
            </View>
          ))
        )}
      </View>

      <Pressable
        onPress={() => router.replace("/(tabs)/dashboard")}
        style={styles.workspaceBtn}
      >
        <Text style={styles.workspaceText}>Switch to User Workspace</Text>
      </Pressable>

      <Pressable onPress={handleLogout} style={styles.logoutBtn}>
        <LogOut size={16} color={colors.highText} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  flex: { flex: 1 },
  identityCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  identityLeft: { flex: 1, marginRight: spacing.sm },
  welcome: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  sub: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: spacing.xs,
  },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  statCard: {
    width: "48.6%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  statLabel: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  statValue: {
    marginTop: 4,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  link: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  muted: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  barItem: { gap: 4 },
  barLabelRow: { flexDirection: "row", justifyContent: "space-between" },
  barLabel: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textSecondary },
  barCount: { fontSize: typography.fontSize.xs, fontFamily: "monospace", color: colors.textMuted },
  track: { height: 8, backgroundColor: colors.surfaceMuted, borderRadius: radii.full, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radii.full },
  moduleGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  moduleCard: {
    width: "31.5%",
    minHeight: 74,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: spacing.sm,
  },
  moduleCardPressed: { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
  moduleLabel: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textPrimary },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    gap: spacing.sm,
  },
  logAction: { fontSize: typography.fontSize.xs, fontFamily: "monospace", fontWeight: "600", color: colors.textPrimary },
  logMeta: { fontSize: 10, color: colors.textMuted },
  workspaceBtn: {
    minHeight: touchTarget.minHeight,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  workspaceText: { color: colors.primary, fontWeight: "600", fontSize: typography.fontSize.sm },
  logoutBtn: {
    minHeight: touchTarget.minHeight,
    borderWidth: 1,
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  logoutText: { color: colors.highText, fontWeight: "600", fontSize: typography.fontSize.sm },
});
