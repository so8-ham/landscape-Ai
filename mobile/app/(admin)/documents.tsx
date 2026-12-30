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
  deleteAdminDocument,
  getAdminDocuments,
  openAdminSignedDocument,
  retryAdminDocument,
} from "../../src/services/adminService";
import {
  extractErrorMessage,
  formatDocumentType,
  formatFileSize,
} from "../../src/utils/formatters";
import type { DocumentRecord } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors, radii, spacing, typography } from "../../src/theme/tokens";

export default function AdminDocumentsScreen() {
  const [docs, setDocs] = useState<DocumentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await getAdminDocuments({ search: search.trim(), limit: 40 });
      setDocs(res.documents || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load documents."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRetry = async (doc: DocumentRecord) => {
    try {
      await retryAdminDocument(doc._id, "Admin mobile retry");
      Alert.alert("Success", "Document extraction retried.");
      await loadData();
    } catch (err) {
      Alert.alert("Retry Failed", extractErrorMessage(err));
    }
  };

  const handleDelete = (doc: DocumentRecord) => {
    Alert.alert("Remove Document", `Delete '${doc.documentName}'?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAdminDocument(doc._id, "Admin removal");
            await loadData();
          } catch (err) {
            Alert.alert("Error", extractErrorMessage(err));
          }
        },
      },
    ]);
  };

  if (loading) return <ScreenLoader label="Loading documents..." />;

  return (
    <FlatList
      style={styles.screen}
      data={docs}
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
            placeholder="Search document name..."
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      }
      renderItem={({ item: d }) => (
        <View style={styles.card}>
          <Text style={styles.name} numberOfLines={2}>
            {d.documentName}
          </Text>
          <Text style={styles.sub}>
            {formatDocumentType(d.documentType)} • {formatFileSize(d.fileSize)}
          </Text>
          <View style={styles.badges}>
            <Badge label={`OCR: ${d.ocrStatus}`} variant="status" />
            <Badge label={d.processingStatus} variant="status" />
          </View>
          <View style={styles.actions}>
            {d.ocrStatus === "FAILED" || d.processingStatus === "FAILED" ? (
              <Pressable onPress={() => handleRetry(d)} style={styles.btnPrimary}>
                <Text style={styles.btnPrimaryText}>Retry</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => openAdminSignedDocument(d._id).catch((e) => Alert.alert("Error", extractErrorMessage(e)))}
              style={styles.btn}
            >
              <Text style={styles.btnText}>Download</Text>
            </Pressable>
            <Pressable onPress={() => handleDelete(d)} style={styles.btnDanger}>
              <Text style={styles.btnDangerText}>Remove</Text>
            </Pressable>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No documents found.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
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
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 6,
  },
  name: { fontSize: typography.fontSize.base, fontWeight: "600", color: colors.textPrimary },
  sub: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: 4 },
  btn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSubtle,
  },
  btnText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.textPrimary },
  btnPrimary: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  btnPrimaryText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.primary },
  btnDanger: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
  },
  btnDangerText: { fontSize: typography.fontSize.xs, fontWeight: "600", color: colors.highText },
  errorText: { color: colors.highText, fontSize: typography.fontSize.xs },
  empty: { textAlign: "center", color: colors.textMuted, padding: spacing.xl, fontSize: typography.fontSize.sm },
});
