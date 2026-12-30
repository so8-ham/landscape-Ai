import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import {
  Camera,
  FileText,
  Image as ImageIcon,
  UploadCloud,
  X,
} from "lucide-react-native";
import { uploadPropertyDocuments } from "../../../src/services/documentService";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  DOCUMENT_TYPE_OPTIONS,
  MAX_UPLOAD_SIZE_BYTES,
} from "../../../src/utils/constants";
import { extractErrorMessage, formatFileSize } from "../../../src/utils/formatters";
import type { DocumentType, PickedUploadFile } from "../../../src/types/models";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../../src/theme/tokens";

export default function UploadDocumentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [documentType, setDocumentType] = useState<DocumentType>("SALE_DEED");
  const [selectedFiles, setSelectedFiles] = useState<PickedUploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const addValidatedFile = (file: PickedUploadFile) => {
    setError("");
    if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type)) {
      setError(`'${file.name}' is unsupported. Use PDF, JPG, JPEG, or PNG.`);
      return;
    }
    if (file.size && file.size > MAX_UPLOAD_SIZE_BYTES) {
      setError(`'${file.name}' exceeds the 10 MB upload limit.`);
      return;
    }
    setSelectedFiles((prev) => [...prev, file].slice(0, 10));
  };

  const handlePickPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png"],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;
      for (const asset of result.assets) {
        addValidatedFile({
          uri: asset.uri,
          name: asset.name || `document-${Date.now()}.pdf`,
          type: asset.mimeType || "application/pdf",
          size: asset.size,
        });
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to open document picker."));
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Permission needed",
          "Allow photo library access to select scanned property documents."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.9,
      });
      if (result.canceled) return;

      for (const asset of result.assets) {
        const mime = asset.mimeType === "image/png" ? "image/png" : "image/jpeg";
        const ext = mime === "image/png" ? "png" : "jpg";
        addValidatedFile({
          uri: asset.uri,
          name: asset.fileName || `scan-${Date.now()}.${ext}`,
          type: mime,
          size: asset.fileSize,
        });
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to open gallery."));
    }
  };

  const handleCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Permission needed",
          "Allow camera access to photograph property documents."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.9,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (asset) {
        addValidatedFile({
          uri: asset.uri,
          name: asset.fileName || `photo-${Date.now()}.jpg`,
          type: "image/jpeg",
          size: asset.fileSize,
        });
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to open camera."));
    }
  };

  const handleUpload = async () => {
    if (!id || selectedFiles.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const docs = await uploadPropertyDocuments(id, selectedFiles, documentType);
      Alert.alert(
        "Upload Complete",
        `${docs.length} document(s) uploaded securely to Cloudinary.`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Document upload failed."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Upload Documents" }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.heading}>1. Select Document Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {DOCUMENT_TYPE_OPTIONS.map((opt) => {
              const active = documentType === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setDocumentType(opt.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>2. Choose Files (PDF, JPG, PNG)</Text>
          <Text style={styles.sub}>
            Maximum 10 MB per file. Files stream directly to private Cloudinary
            storage.
          </Text>

          <View style={styles.pickerGrid}>
            <Pressable onPress={handlePickPdf} style={styles.pickerBtn}>
              <FileText size={20} color={colors.primary} />
              <Text style={styles.pickerText}>Browse Files</Text>
            </Pressable>

            <Pressable onPress={handlePickGallery} style={styles.pickerBtn}>
              <ImageIcon size={20} color={colors.primary} />
              <Text style={styles.pickerText}>Gallery</Text>
            </Pressable>

            <Pressable onPress={handleCamera} style={styles.pickerBtn}>
              <Camera size={20} color={colors.primary} />
              <Text style={styles.pickerText}>Camera</Text>
            </Pressable>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {selectedFiles.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.heading}>
              Staged Files ({selectedFiles.length})
            </Text>
            {selectedFiles.map((file, idx) => (
              <View key={`${file.uri}-${idx}`} style={styles.fileRow}>
                <View style={styles.fileMeta}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={styles.fileSize}>
                    {file.type} • {formatFileSize(file.size)}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                  style={styles.removeBtn}
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}

            <Pressable
              disabled={uploading}
              onPress={handleUpload}
              style={[styles.uploadBtn, uploading && styles.disabled]}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <UploadCloud size={18} color={colors.white} />
              )}
              <Text style={styles.uploadBtnText}>
                {uploading
                  ? "Uploading to Cloudinary..."
                  : `Upload ${selectedFiles.length} File(s)`}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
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
  },
  heading: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  sub: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  chipRow: { gap: spacing.sm, paddingTop: spacing.xs },
  chip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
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
  pickerGrid: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  pickerBtn: {
    flex: 1,
    minHeight: 74,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pickerText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  fileMeta: { flex: 1, marginRight: spacing.sm },
  fileName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  fileSize: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadBtn: {
    marginTop: spacing.lg,
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  uploadBtnText: {
    color: colors.white,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  disabled: { opacity: 0.65 },
});
