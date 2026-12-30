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
  archiveAdminProperty,
  getAdminProperties,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDate } from "../../src/utils/formatters";
import { PROPERTY_STATUSES } from "../../src/utils/constants";
import type { Property } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

export default function AdminPropertiesScreen() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminProperties({ search: search.trim(), status, limit: 40 });
      setProperties(res.properties || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load properties."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleArchive = (p: Property) => {
    Alert.alert("Archive Property", `Archive '${p.propertyName}'?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Archive",
        style: "destructive",
        onPress: async () => {
          try {
            await archiveAdminProperty(p._id, "Admin mobile archive");
            await loadData();
          } catch (err) {
            Alert.alert("Error", extractErrorMessage(err));
          }
        },
      },
    ]);
  };

  if (loading) return <ScreenLoader label="Loading properties..." />;

  return (
    <FlatList
      style={styles.screen}
      data={properties}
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
            value={search}
            onChangeText={setSearch}
            placeholder="Search property name or location..."
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {["", ...PROPERTY_STATUSES].map((s) => (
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
      renderItem={({ item: p }) => {
        const ownerEmail =
          p.userId && typeof p.userId === "object" ? p.userId.email : "—";
        return (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.flex}>
                <Text style={styles.name}>{p.propertyName}</Text>
                <Text style={styles.sub}>
                  {p.propertyType} • {p.district}, {p.state}
                </Text>
              </View>
              <Badge label={p.status} variant="status" />
            </View>
            <Text style={styles.meta}>
              Owner: {ownerEmail} • {p.documentCount ?? 0} doc(s) • {formatDate(p.createdAt)}
            </Text>
            {p.status !== "ARCHIVED" ? (
              <Pressable onPress={() => handleArchive(p)} style={styles.archiveBtn}>
                <Text style={styles.archiveText}>Archive Property</Text>
              </Pressable>
            ) : null}
          </View>
        );
      }}
      ListEmptyComponent={
        <Text style={styles.empty}>No properties found.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
  flex: { flex: 1 },
  header: { gap: spacing.sm, marginBottom: spacing.sm },
  input: {
    minHeight: 42,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: spacing.sm },
  name: { fontSize: typography.fontSize.base, fontWeight: "600", color: colors.textPrimary },
  sub: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  meta: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  archiveBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
    marginTop: 2,
  },
  archiveText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.highText },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
