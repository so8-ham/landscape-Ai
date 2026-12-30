import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { User } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, touchTarget, typography } from "../../src/theme/tokens";

export default function AdminSettingsScreen() {
  const [admin, setAdmin] = useState<User | null>(null);
  const [maxFileSizeMb, setMaxFileSizeMb] = useState("10");
  const [allowRegistrations, setAllowRegistrations] = useState(true);
  const [maintenanceNotice, setMaintenanceNotice] = useState("");
  const [supportedFileTypes, setSupportedFileTypes] = useState<string[]>([]);
  const [aiProvider, setAiProvider] = useState("");
  const [aiModel, setAiModel] = useState("");
  const [environment, setEnvironment] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminSettings();
      setAdmin(res.admin);
      setMaxFileSizeMb(String(res.settings.maxFileSizeMb ?? 10));
      setAllowRegistrations(Boolean(res.settings.allowRegistrations));
      setMaintenanceNotice(res.settings.maintenanceNotice || "");
      setSupportedFileTypes(res.settings.supportedFileTypes || []);
      setAiProvider(res.settings.aiProvider || "—");
      setAiModel(res.settings.aiModel || "—");
      setEnvironment(res.settings.environment || "—");
      setUpdatedAt(res.settings.updatedAt || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load admin settings."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSave = async () => {
    const parsedMax = Number(maxFileSizeMb);
    if (!Number.isFinite(parsedMax) || parsedMax < 1 || parsedMax > 50) {
      Alert.alert("Invalid Value", "Max file size must be between 1 and 50 MB.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateAdminSettings({
        maxFileSizeMb: parsedMax,
        allowRegistrations,
        maintenanceNotice: maintenanceNotice.trim(),
      });
      setUpdatedAt(updated?.updatedAt || new Date().toISOString());
      Alert.alert("Saved", "Platform settings updated successfully.");
    } catch (err) {
      Alert.alert("Save Failed", extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ScreenLoader label="Loading settings..." />;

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

      {admin ? (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Administrator Profile</Text>
            <Badge label={admin.role} variant="status" />
          </View>
          <ReadOnlyRow label="Name" value={admin.name} />
          <ReadOnlyRow label="Email" value={admin.email} />
          <ReadOnlyRow label="Account Type" value={admin.accountType} />
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Platform Controls</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Max Upload File Size (MB)</Text>
          <TextInput
            style={styles.input}
            value={maxFileSizeMb}
            onChangeText={setMaxFileSizeMb}
            keyboardType="numeric"
            placeholder="10"
            placeholderTextColor={colors.textSubtle}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchTextWrap}>
            <Text style={styles.fieldLabel}>Allow New Registrations</Text>
            <Text style={styles.helperText}>
              Toggle public account signup across web and mobile.
            </Text>
          </View>
          <Switch
            value={allowRegistrations}
            onValueChange={setAllowRegistrations}
            trackColor={{ false: colors.borderStrong, true: colors.primaryBorder }}
            thumbColor={allowRegistrations ? colors.primary : colors.surfaceMuted}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Maintenance Notice</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={maintenanceNotice}
            onChangeText={setMaintenanceNotice}
            placeholder="Optional notice displayed during scheduled maintenance"
            placeholderTextColor={colors.textSubtle}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveBtn, saving && styles.disabledBtn]}
        >
          <Text style={styles.saveBtnText}>
            {saving ? "Saving Settings..." : "Save Settings"}
          </Text>
        </Pressable>

        {updatedAt ? (
          <Text style={styles.updatedMeta}>
            Last updated: {formatDateTime(updatedAt)}
          </Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Runtime Configuration (Read-Only)</Text>
        <ReadOnlyRow label="Environment" value={environment} mono />
        <ReadOnlyRow label="AI Provider" value={aiProvider} />
        <ReadOnlyRow label="AI Model" value={aiModel} mono />
        <ReadOnlyRow
          label="Supported Types"
          value={
            supportedFileTypes.length > 0
              ? supportedFileTypes.join(", ")
              : "PDF, JPG, JPEG, PNG"
          }
        />
      </View>
    </ScrollView>
  );
}

function ReadOnlyRow({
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
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textSecondary },
  helperText: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    minHeight: touchTarget.minHeight,
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
  },
  textArea: { minHeight: 84, paddingVertical: spacing.sm },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.divider,
  },
  switchTextWrap: { flex: 1, gap: 2 },
  saveBtn: {
    minHeight: touchTarget.minHeight,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radii.md,
    backgroundColor: colors.primary,
  },
  saveBtnText: { fontSize: typography.fontSize.sm, fontWeight: "600", color: colors.white },
  disabledBtn: { opacity: 0.6 },
  updatedMeta: { fontSize: typography.fontSize.xs, color: colors.textMuted, textAlign: "center" },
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
  mono: { fontFamily: "monospace" },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
});
