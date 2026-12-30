import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  FileUp,
  FolderPlus,
  LayoutGrid,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react-native";
import { useAuth } from "../../src/hooks/useAuth";
import { getProperties } from "../../src/services/propertyService";
import {
  extractErrorMessage,
  formatDate,
} from "../../src/utils/formatters";
import type { AnalysisSummaryRef, Property } from "../../src/types/models";
import { PropertyCard } from "../../src/components/property/PropertyCard";
import { DisclaimerBanner } from "../../src/components/common/DisclaimerBanner";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, spacing, typography } from "../../src/theme/tokens";

const NAVY = "#0C1F38";
const ICE_BG = "#EBF3FC";
const ACTIVE_CIRCLE = "#D9E9FB";
const SOFT_BG = "#F6F8FB";

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning,";
  if (hour < 17) return "Good Afternoon,";
  return "Good Evening,";
};

const getInitials = (name?: string | null): string => {
  if (!name) return "PG";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function DashboardScreen() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOverview = useCallback(async () => {
    setError("");
    try {
      const res = await getProperties({ limit: 20, page: 1 });
      setProperties(res.properties || []);
      setTotalCount(res.pagination?.total ?? (res.properties?.length || 0));
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load dashboard."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const onRefresh = () => {
    setRefreshing(true);
    void fetchOverview();
  };

  if (loading) {
    return <ScreenLoader label="Loading dashboard..." />;
  }

  const analyzedCount = properties.filter((p) => p.status === "ANALYZED").length;
  const elevatedRiskCount = properties.filter((p) => {
    const latest =
      p.latestAnalysisId && typeof p.latestAnalysisId === "object"
        ? (p.latestAnalysisId as AnalysisSummaryRef)
        : null;
    return latest?.riskLevel === "HIGH" || latest?.riskLevel === "CRITICAL";
  }).length;

  const latestProperty = properties[0] || null;
  const latestAnalysis =
    latestProperty?.latestAnalysisId &&
    typeof latestProperty.latestAnalysisId === "object"
      ? (latestProperty.latestAnalysisId as AnalysisSummaryRef)
      : null;

  const displayName = user?.name || "PropertyGuard User";
  const heroPrimaryValue = latestProperty
    ? latestAnalysis?.riskScore !== null &&
      latestAnalysis?.riskScore !== undefined
      ? String(latestAnalysis.riskScore).padStart(2, "0")
      : String(totalCount).padStart(2, "0")
    : "00";

  const heroLabel = latestProperty
    ? latestAnalysis?.riskScore !== null &&
      latestAnalysis?.riskScore !== undefined
      ? `Latest Risk Score • ${latestProperty.propertyName}`
      : `Active Dossier • ${latestProperty.propertyName}`
    : "Your Due Diligence Hub";

  const heroSubtitle = latestProperty
    ? `${latestProperty.district}, ${latestProperty.state}`
    : "Add your first property to start";

  const heroMeta = latestProperty
    ? `Updated ${formatDate(latestProperty.updatedAt)}`
    : "PDF & image verification ready";

  const handleHeroPress = () => {
    if (latestProperty) {
      router.push({
        pathname: "/properties/[id]",
        params: { id: latestProperty._id },
      });
    } else {
      router.push("/(tabs)/add-property");
    }
  };

  const handleBellPress = () => {
    if (elevatedRiskCount > 0) {
      Alert.alert(
        "Risk Alerts",
        `${elevatedRiskCount} property dossier${
          elevatedRiskCount === 1 ? "" : "s"
        } flagged as High or Critical risk.`
      );
      return;
    }
    Alert.alert(
      "All Clear",
      "No High or Critical risk alerts across your recent dossiers."
    );
  };

  const handleUploadQuickAccess = () => {
    if (latestProperty) {
      router.push({
        pathname: "/properties/[id]/upload",
        params: { id: latestProperty._id },
      });
    } else {
      router.push("/(tabs)/add-property");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={NAVY}
          />
        }
      >
        {/* Top Avatar + Bell Row */}
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            style={styles.avatarCircle}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </Pressable>

          <Pressable
            onPress={handleBellPress}
            style={styles.bellBtn}
            accessibilityRole="button"
            accessibilityLabel="Risk alerts"
          >
            <Bell size={18} color={NAVY} strokeWidth={1.8} />
            {elevatedRiskCount > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingSmall}>{getGreeting()}</Text>
          <Text style={styles.greetingName} numberOfLines={1}>
            {displayName}
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Dark Navy Hero Card */}
        <Pressable
          onPress={handleHeroPress}
          style={({ pressed }) => [
            styles.heroCard,
            pressed && styles.heroCardPressed,
          ]}
        >
          <View style={styles.heroLeft}>
            <Text style={styles.heroLabel} numberOfLines={1}>
              {heroLabel}
            </Text>
            <Text style={styles.heroValue}>{heroPrimaryValue}</Text>
            <Text style={styles.heroSubtitle} numberOfLines={1}>
              {heroSubtitle}
            </Text>
            <Text style={styles.heroMeta}>{heroMeta}</Text>
          </View>

          <View style={styles.heroRight}>
            <View style={styles.heroIconRing}>
              <View style={styles.heroIconInner}>
                <ShieldCheck size={34} color="#DCEBFF" strokeWidth={1.6} />
              </View>
            </View>
            <View style={styles.heroArrowPill}>
              <ArrowRight size={14} color={NAVY} strokeWidth={2.2} />
            </View>
          </View>
        </Pressable>

        {/* Soft Blue Overview Card */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>Property Overview</Text>
            <Text style={styles.overviewPeriod}>All Time</Text>
          </View>

          <View style={styles.metricRow}>
            <View style={styles.metricTile}>
              <Text style={styles.metricLabel}>Total</Text>
              <Text style={styles.metricValue}>{totalCount}</Text>
              <View style={styles.metricFooter}>
                <Text style={styles.metricUnit}>dossiers</Text>
                <Building2 size={12} color="#64748B" strokeWidth={1.8} />
              </View>
            </View>

            <View style={styles.metricTile}>
              <Text style={styles.metricLabel}>Analysed</Text>
              <Text style={styles.metricValue}>{analyzedCount}</Text>
              <View style={styles.metricFooter}>
                <Text style={styles.metricUnit}>checked</Text>
                <CheckCircle2 size={12} color="#0F766E" strokeWidth={1.8} />
              </View>
            </View>

            <View style={styles.metricTile}>
              <Text style={styles.metricLabel}>Alerts</Text>
              <Text style={styles.metricValue}>{elevatedRiskCount}</Text>
              <View style={styles.metricFooter}>
                <Text style={styles.metricUnit}>flagged</Text>
                <AlertTriangle
                  size={12}
                  color={elevatedRiskCount > 0 ? "#DC2626" : "#64748B"}
                  strokeWidth={1.8}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Quick Access Card */}
        <View style={styles.quickCard}>
          <Text style={styles.quickTitle}>Quick Access</Text>

          <View style={styles.quickGrid}>
            <Pressable
              onPress={() => router.push("/(tabs)/properties")}
              style={styles.quickItem}
            >
              <View style={[styles.quickCircle, styles.quickCircleActive]}>
                <LayoutGrid size={19} color={NAVY} strokeWidth={1.8} />
              </View>
              <Text style={styles.quickLabel}>Properties</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(tabs)/add-property")}
              style={styles.quickItem}
            >
              <View style={styles.quickCircle}>
                <FolderPlus size={19} color={NAVY} strokeWidth={1.7} />
              </View>
              <Text style={styles.quickLabel}>Add Dossier</Text>
            </Pressable>

            <Pressable
              onPress={handleUploadQuickAccess}
              style={styles.quickItem}
            >
              <View style={styles.quickCircle}>
                <FileUp size={19} color={NAVY} strokeWidth={1.7} />
              </View>
              <Text style={styles.quickLabel}>Upload Docs</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                router.push(isAdmin ? "/(admin)/dashboard" : "/(tabs)/profile")
              }
              style={styles.quickItem}
            >
              <View style={styles.quickCircle}>
                {isAdmin ? (
                  <ShieldCheck size={19} color={NAVY} strokeWidth={1.7} />
                ) : (
                  <UserIcon size={19} color={NAVY} strokeWidth={1.7} />
                )}
              </View>
              <Text style={styles.quickLabel}>
                {isAdmin ? "Admin Panel" : "My Account"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Recent Property Dossiers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Dossiers</Text>
          <Pressable onPress={() => router.push("/(tabs)/properties")}>
            <Text style={styles.linkText}>View all</Text>
          </Pressable>
        </View>

        {properties.length === 0 ? (
          <View style={styles.emptyCard}>
            <Building2 size={26} color={colors.textSubtle} />
            <Text style={styles.emptyTitle}>No properties added yet</Text>
            <Text style={styles.emptySub}>
              Create your first property dossier to upload deeds and run checks.
            </Text>
            <Pressable
              onPress={() => router.push("/(tabs)/add-property")}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>Add First Property</Text>
            </Pressable>
          </View>
        ) : (
          properties.slice(0, 4).map((prop) => (
            <PropertyCard
              key={prop._id}
              property={prop}
              onPress={(id) =>
                router.push({ pathname: "/properties/[id]", params: { id } })
              }
            />
          ))
        )}

        <View style={styles.disclaimerWrap}>
          <DisclaimerBanner />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SOFT_BG,
  },
  screen: {
    flex: 1,
    backgroundColor: SOFT_BG,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 108,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: NAVY,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5EAF2",
  },
  bellDot: {
    position: "absolute",
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#DC2626",
  },
  greetingBlock: {
    marginBottom: spacing.lg,
  },
  greetingSmall: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  greetingName: {
    marginTop: 2,
    fontSize: 24,
    fontWeight: "700",
    color: NAVY,
    letterSpacing: -0.4,
  },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.highText,
    fontSize: typography.fontSize.sm,
  },
  heroCard: {
    backgroundColor: NAVY,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  heroCardPressed: {
    opacity: 0.94,
  },
  heroLeft: {
    flex: 1,
    paddingRight: 12,
  },
  heroLabel: {
    fontSize: 12,
    color: "#B6C6DB",
    fontWeight: "500",
  },
  heroValue: {
    marginTop: 6,
    fontSize: 34,
    fontWeight: "700",
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#DCE7F5",
    fontWeight: "500",
  },
  heroMeta: {
    marginTop: 2,
    fontSize: 12,
    color: "#94AAC6",
  },
  heroRight: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 14,
  },
  heroIconRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroArrowPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  overviewCard: {
    backgroundColor: ICE_BG,
    borderRadius: 20,
    padding: 16,
    marginBottom: spacing.md,
  },
  overviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  overviewTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: NAVY,
  },
  overviewPeriod: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
  },
  metricTile: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2ECF7",
  },
  metricLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
  metricValue: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: "700",
    color: NAVY,
    fontVariant: ["tabular-nums"],
  },
  metricFooter: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricUnit: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "500",
  },
  quickCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: "#E8EDF5",
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: NAVY,
    marginBottom: 14,
  },
  quickGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  quickItem: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  quickCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F2F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  quickCircleActive: {
    backgroundColor: ACTIVE_CIRCLE,
  },
  quickLabel: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "500",
    textAlign: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: NAVY,
  },
  linkText: {
    fontSize: 13,
    fontWeight: "600",
    color: NAVY,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    borderRadius: 16,
    padding: spacing.xxl,
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: spacing.md,
    fontSize: 15,
    fontWeight: "600",
    color: NAVY,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: spacing.lg,
    minHeight: 42,
    backgroundColor: NAVY,
    borderRadius: 21,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  disclaimerWrap: {
    marginTop: spacing.md,
  },
});
