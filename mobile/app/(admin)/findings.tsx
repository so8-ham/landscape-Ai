import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  getAdminFindings,
  reviewAdminFinding,
} from "../../src/services/adminService";
import { extractErrorMessage, formatDateTime } from "../../src/utils/formatters";
import type { Finding, FindingStatus } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, touchTarget, typography } from "../../src/theme/tokens";

const SEVERITIES = ["", "CRITICAL", "HIGH", "MEDIUM", "LOW"];
const REVIEW_STATUSES: FindingStatus[] = [
  "OPEN",
  "UNDER_REVIEW",
  "RESOLVED",
  "DISMISSED",
];

export default function AdminFindingsScreen() {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [categories, setCategories] = useState<Array<{ category: string; count: number }>>([]);
  const [severity, setSeverity] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [nextStatus, setNextStatus] = useState<FindingStatus>("OPEN");
  const [reviewNote, setReviewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminFindings({ severity, limit: 40 });
      setFindings(res.findings || []);
      setCategories(res.categoryBreakdown || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load findings."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [severity]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openReviewModal = (finding: Finding) => {
    setSelectedFinding(finding);
    setNextStatus(finding.status);
    setReviewNote(finding.reviewNote || "");
  };

  const handleSaveReview = async () => {
    if (!selectedFinding) return;
    setSaving(true);
    try {
      await reviewAdminFinding(selectedFinding._id, {
        status: nextStatus,
        reviewNote: reviewNote.trim() || undefined,
      });
      setSelectedFinding(null);
      Alert.alert("Updated", "Finding review status saved.");
      await loadData();
    } catch (err) {
      Alert.alert("Update Failed", extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ScreenLoader label="Loading findings..." />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={findings}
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {SEVERITIES.map((s) => (
                <Pressable
                  key={s || "ALL"}
                  onPress={() => setSeverity(s)}
                  style={[styles.chip, severity === s && styles.chipActive]}
                >
                  <Text style={[styles.chipText, severity === s && styles.chipTextActive]}>
                    {s || "ALL"}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {categories.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {categories.map((c) => (
                  <View key={c.category} style={styles.catChip}>
                    <Text style={styles.catText}>
                      {c.category}: {c.count}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item: f }) => {
          const propName =
            f.propertyId && typeof f.propertyId === "object"
              ? f.propertyId.propertyName
              : "Property";
          const analysisRef =
            f.analysisId && typeof f.analysisId === "object"
              ? f.analysisId.analysisNumber
              : null;
          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.badgesRow}>
                  <Badge label={f.severity} variant="risk" />
                  <Badge label={f.status} variant="status" />
                </View>
                <Text style={styles.points}>+{f.scoreContribution} pts</Text>
              </View>

              <Text style={styles.title}>{f.title}</Text>
              <Text style={styles.desc} numberOfLines={3}>
                {f.description}
              </Text>

              <Text style={styles.meta}>
                {propName}
                {analysisRef ? ` • ${analysisRef}` : ""} • {formatDateTime(f.createdAt)}
              </Text>

              {f.expectedValue || f.detectedValue ? (
                <View style={styles.compareBox}>
                  <Text style={styles.compareLabel}>
                    Expected: <Text style={styles.compareValue}>{f.expectedValue || "—"}</Text>
                  </Text>
                  <Text style={styles.compareLabel}>
                    Detected: <Text style={styles.compareValue}>{f.detectedValue || "—"}</Text>
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={() => openReviewModal(f)}
                style={styles.reviewBtn}
              >
                <Text style={styles.reviewBtnText}>Update Review Status</Text>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No findings match this filter.</Text>}
      />

      <Modal
        visible={Boolean(selectedFinding)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedFinding(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Review Finding</Text>
            <Text style={styles.modalSub} numberOfLines={2}>
              {selectedFinding?.title}
            </Text>

            <Text style={styles.fieldLabel}>Status</Text>
            <View style={styles.statusGrid}>
              {REVIEW_STATUSES.map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setNextStatus(st)}
                  style={[
                    styles.statusOption,
                    nextStatus === st && styles.statusOptionActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      nextStatus === st && styles.statusOptionTextActive,
                    ]}
                  >
                    {st.replace("_", " ")}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Review Note (Optional)</Text>
            <TextInput
              style={styles.noteInput}
              value={reviewNote}
              onChangeText={setReviewNote}
              placeholder="Document reason for review or dismissal"
              placeholderTextColor={colors.textSubtle}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setSelectedFinding(null)}
                style={styles.cancelBtn}
                disabled={saving}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveReview}
                style={[styles.saveBtn, saving && styles.disabledBtn]}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>
                  {saving ? "Saving..." : "Save Status"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  catChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catText: { fontSize: typography.fontSize.xs, color: colors.textMuted, fontVariant: ["tabular-nums"] },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 6,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badgesRow: { flexDirection: "row", gap: 6, alignItems: "center" },
  points: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    fontWeight: "600",
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  title: { fontSize: typography.fontSize.base, fontWeight: "600", color: colors.textPrimary },
  desc: { fontSize: typography.fontSize.xs, color: colors.textSecondary, lineHeight: 17 },
  meta: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  compareBox: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: 2,
  },
  compareLabel: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  compareValue: { color: colors.textPrimary, fontFamily: "monospace" },
  reviewBtn: {
    alignSelf: "flex-start",
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    marginTop: 2,
  },
  reviewBtnText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.primary },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: { fontSize: typography.fontSize.lg, fontWeight: "600", color: colors.textPrimary },
  modalSub: { fontSize: typography.fontSize.sm, color: colors.textSecondary },
  fieldLabel: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textSecondary },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  statusOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
  },
  statusOptionActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  statusOptionText: { fontSize: typography.fontSize.xs, color: colors.textSecondary, fontWeight: "500" },
  statusOptionTextActive: { color: colors.primary, fontWeight: "600" },
  noteInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    minHeight: 80,
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
  },
  modalActions: { flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" },
  cancelBtn: {
    minHeight: touchTarget.minHeight,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: { fontSize: typography.fontSize.sm, fontWeight: "500", color: colors.textSecondary },
  saveBtn: {
    minHeight: touchTarget.minHeight,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
  },
  saveBtnText: { fontSize: typography.fontSize.sm, fontWeight: "600", color: colors.white },
  disabledBtn: { opacity: 0.6 },
});
