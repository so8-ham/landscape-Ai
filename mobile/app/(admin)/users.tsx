import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "../../src/services/adminService";
import { useAuth } from "../../src/hooks/useAuth";
import { extractErrorMessage, formatDate } from "../../src/utils/formatters";
import type { User, UserRole } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

export default function AdminUsersScreen() {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [accountType, setAccountType] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminUsers({ search: search.trim(), accountType, limit: 40 });
      setUsers(res.users || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load users."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, accountType]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = (u: User) => {
    Alert.alert(
      `${u.isActive ? "Deactivate" : "Activate"} User`,
      `${u.isActive ? "Deactivate" : "Activate"} ${u.email}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: u.isActive ? "Deactivate" : "Activate",
          style: u.isActive ? "destructive" : "default",
          onPress: async () => {
            try {
              await updateAdminUserStatus(u._id, { isActive: !u.isActive });
              await loadUsers();
            } catch (err) {
              Alert.alert("Error", extractErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  const handleChangeRole = (u: User) => {
    const options: UserRole[] = ["USER", "ADMIN", "SUPER_ADMIN"];
    Alert.alert(
      "Change Role",
      `Select new role for ${u.email}`,
      [
        ...options.map((r) => ({
          text: r,
          onPress: async () => {
            try {
              await updateAdminUserRole(u._id, { role: r });
              await loadUsers();
            } catch (err) {
              Alert.alert("Error", extractErrorMessage(err));
            }
          },
        })),
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  if (loading) return <ScreenLoader label="Loading users..." />;

  return (
    <FlatList
      style={styles.screen}
      data={users}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadUsers();
          }}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name or email..."
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />
          <View style={styles.chipRow}>
            {["", "INDIVIDUAL", "BUSINESS"].map((t) => (
              <Pressable
                key={t || "ALL"}
                onPress={() => setAccountType(t)}
                style={[styles.chip, accountType === t && styles.chipActive]}
              >
                <Text style={[styles.chipText, accountType === t && styles.chipTextActive]}>
                  {t || "ALL"}
                </Text>
              </Pressable>
            ))}
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item: u }) => {
        const isSelf = u._id === currentAdmin?._id;
        return (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.flex}>
                <Text style={styles.name}>{u.name}</Text>
                <Text style={styles.sub}>{u.email}</Text>
              </View>
              <Badge label={u.isActive ? "ACTIVE" : "FAILED"} variant="status" />
            </View>
            <Text style={styles.meta}>
              {u.accountType} • {u.role} • {u.propertyCount ?? 0} prop(s) • Joined {formatDate(u.createdAt)}
            </Text>
            <View style={styles.actions}>
              <Pressable
                disabled={isSelf}
                onPress={() => handleToggleStatus(u)}
                style={[styles.btn, isSelf && styles.disabled]}
              >
                <Text style={styles.btnText}>
                  {u.isActive ? "Deactivate" : "Activate"}
                </Text>
              </Pressable>
              {currentAdmin?.role === "SUPER_ADMIN" ? (
                <Pressable
                  disabled={isSelf}
                  onPress={() => handleChangeRole(u)}
                  style={[styles.btnPrimary, isSelf && styles.disabled]}
                >
                  <Text style={styles.btnPrimaryText}>Change Role</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      }}
      ListEmptyComponent={
        <Text style={styles.empty}>No users match your filters.</Text>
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
  chipRow: { flexDirection: "row", gap: spacing.sm },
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
  sub: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  meta: { fontSize: typography.fontSize.xs, color: colors.textSecondary },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: 4 },
  btn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSubtle,
  },
  btnText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textPrimary },
  btnPrimary: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  btnPrimaryText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.primary },
  disabled: { opacity: 0.4 },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
