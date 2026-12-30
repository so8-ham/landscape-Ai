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
import { useRouter } from "expo-router";
import { Building2, Search, X } from "lucide-react-native";
import { getProperties } from "../../src/services/propertyService";
import { extractErrorMessage } from "../../src/utils/formatters";
import { PROPERTY_STATUSES, PROPERTY_TYPES } from "../../src/utils/constants";
import type { Property, PropertyStatus, PropertyType } from "../../src/types/models";
import { PropertyCard } from "../../src/components/property/PropertyCard";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

export default function PropertiesScreen() {
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "">("");
  const [status, setStatus] = useState<PropertyStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchList = useCallback(async () => {
    setError("");
    try {
      const data = await getProperties({
        search: search.trim(),
        propertyType,
        status,
        limit: 30,
        page: 1,
      });
      setProperties(data.properties || []);
      setTotal(data.pagination?.total ?? 0);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to fetch properties."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, propertyType, status]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const handleReset = () => {
    setSearch("");
    setPropertyType("");
    setStatus("");
  };

  if (loading) {
    return <ScreenLoader label="Loading properties..." />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={properties}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void fetchList();
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Text style={styles.countText}>{total} property dossier(s)</Text>

            <View style={styles.searchWrap}>
              <Search size={16} color={colors.textSubtle} style={styles.searchIcon} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search name, survey no, owner..."
                placeholderTextColor={colors.textSubtle}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {search ? (
                <Pressable onPress={() => setSearch("")} style={styles.clearBtn}>
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                onPress={() => setPropertyType("")}
                style={[styles.chip, propertyType === "" && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    propertyType === "" && styles.chipTextActive,
                  ]}
                >
                  All Types
                </Text>
              </Pressable>
              {PROPERTY_TYPES.map((t) => {
                const active = propertyType === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setPropertyType(active ? "" : t)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                    >
                      {t}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                onPress={() => setStatus("")}
                style={[styles.chip, status === "" && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    status === "" && styles.chipTextActive,
                  ]}
                >
                  All Statuses
                </Text>
              </Pressable>
              {PROPERTY_STATUSES.map((s) => {
                const active = status === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setStatus(active ? "" : s)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={(id) =>
              router.push({ pathname: "/properties/[id]", params: { id } })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Building2 size={26} color={colors.textSubtle} />
            <Text style={styles.emptyTitle}>No matching properties</Text>
            <Text style={styles.emptySub}>
              Adjust your search/filters or add a new property dossier.
            </Text>
            {search || propertyType || status ? (
              <Pressable onPress={handleReset} style={styles.resetBtn}>
                <Text style={styles.resetText}>Reset Filters</Text>
              </Pressable>
            ) : null}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  listContent: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  headerWrap: { gap: spacing.sm, marginBottom: spacing.md },
  countText: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    fontWeight: typography.fontWeight.medium,
  },
  searchWrap: {
    position: "relative",
    justifyContent: "center",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    minHeight: 44,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingLeft: 38,
    paddingRight: 38,
    fontSize: typography.fontSize.base,
    color: colors.textPrimary,
  },
  clearBtn: {
    position: "absolute",
    right: 6,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRow: { gap: spacing.sm, paddingVertical: 2 },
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
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    alignItems: "center",
    marginTop: spacing.md,
  },
  emptyTitle: {
    marginTop: spacing.sm,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  emptySub: {
    marginTop: 4,
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
    textAlign: "center",
  },
  resetBtn: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  resetText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
});
