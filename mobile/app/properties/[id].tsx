import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  Edit3,
  FileUp,
  Play,
  Trash2,
  X,
} from "lucide-react-native";
import {
  deleteProperty,
  getPropertyById,
  updateProperty,
  type PropertyPayload,
} from "../../src/services/propertyService";
import {
  deleteDocument,
  getPropertyDocuments,
  openSignedDocument,
} from "../../src/services/documentService";
import {
  analyzeProperty,
  extractDocument,
  getDocumentExtractions,
  getPropertyAnalyses,
} from "../../src/services/analysisService";
import {
  extractErrorMessage,
  extractFieldErrors,
  formatDateTime,
} from "../../src/utils/formatters";
import type {
  Analysis,
  DocumentRecord,
  Extraction,
  Property,
} from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import { DocumentCard } from "../../src/components/documents/DocumentCard";
import { ExtractionModal } from "../../src/components/documents/ExtractionModal";
import { PropertyForm } from "../../src/components/property/PropertyForm";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

type DetailTab = "documents" | "analyses" | "overview";

export default function PropertyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [property, setProperty] = useState<Property | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<DetailTab>("documents");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [busyDoc, setBusyDoc] = useState<{ id: string; action: string } | null>(
    null
  );
  const [error, setError] = useState("");

  const [inspection, setInspection] = useState<{
    visible: boolean;
    documentName: string;
    extractions: Extraction[];
  }>({ visible: false, documentName: "", extractions: [] });

  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>(
    {}
  );

  const loadDossier = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const [propRes, docRes, analysisRes] = await Promise.all([
        getPropertyById(id),
        getPropertyDocuments(id),
        getPropertyAnalyses(id),
      ]);
      setProperty(propRes.property);
      const docs = docRes.documents || [];
      setDocuments(docs);
      setSelectedDocIds((prev) =>
        prev.length > 0 ? prev : docs.map((d) => d._id)
      );
      setAnalyses(analysisRes.analyses || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load property dossier."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDossier();
  }, [loadDossier]);

  const toggleSelect = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((d) => d !== docId) : [...prev, docId]
    );
  };

  const handleExtract = async (doc: DocumentRecord) => {
    setBusyDoc({ id: doc._id, action: "extract" });
    setError("");
    try {
      const res = await extractDocument(doc._id);
      setInspection({
        visible: true,
        documentName: doc.documentName,
        extractions: [res.extraction],
      });
      await loadDossier();
    } catch (err) {
      setError(extractErrorMessage(err, "Extraction failed."));
    } finally {
      setBusyDoc(null);
    }
  };

  const handleInspect = async (doc: DocumentRecord) => {
    setBusyDoc({ id: doc._id, action: "inspect" });
    setError("");
    try {
      const res = await getDocumentExtractions(doc._id);
      setInspection({
        visible: true,
        documentName: doc.documentName,
        extractions: res.extractions || [],
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to fetch extractions."));
    } finally {
      setBusyDoc(null);
    }
  };

  const handleDownload = async (doc: DocumentRecord) => {
    setBusyDoc({ id: doc._id, action: "download" });
    setError("");
    try {
      await openSignedDocument(doc._id);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to open document."));
    } finally {
      setBusyDoc(null);
    }
  };

  const handleDeleteDoc = (doc: DocumentRecord) => {
    Alert.alert(
      "Delete Document",
      `Remove '${doc.documentName}' from this dossier and Cloudinary?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setBusyDoc({ id: doc._id, action: "delete" });
            try {
              await deleteDocument(doc._id);
              await loadDossier();
            } catch (err) {
              setError(extractErrorMessage(err, "Delete failed."));
            } finally {
              setBusyDoc(null);
            }
          },
        },
      ]
    );
  };

  const handleRunAnalysis = async () => {
    if (!id || documents.length === 0) return;
    setAnalyzing(true);
    setError("");
    try {
      const docIds =
        selectedDocIds.length > 0 ? selectedDocIds : documents.map((d) => d._id);
      const res = await analyzeProperty(id, docIds);
      router.push({
        pathname: "/analyses/[id]",
        params: { id: res.analysis._id },
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Analysis failed."));
      await loadDossier();
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveEdit = async (payload: PropertyPayload) => {
    if (!id) return;
    setEditSaving(true);
    setEditError("");
    setEditFieldErrors({});
    try {
      const updated = await updateProperty(id, payload);
      setProperty(updated);
      setEditOpen(false);
    } catch (err) {
      setEditError(extractErrorMessage(err, "Failed to update property."));
      setEditFieldErrors(extractFieldErrors(err));
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeletePropertyPrompt = () => {
    if (!id) return;
    Alert.alert(
      "Archive or Delete Property",
      "Properties with linked records are safely archived by default.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive Safely",
          onPress: async () => {
            try {
              const res = await deleteProperty(id, { force: false });
              if (res.data?.archived) await loadDossier();
              else router.replace("/(tabs)/properties");
            } catch (err) {
              setError(extractErrorMessage(err));
            }
          },
        },
        {
          text: "Delete Permanently",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProperty(id, { force: true });
              router.replace("/(tabs)/properties");
            } catch (err) {
              setError(extractErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  if (loading) return <ScreenLoader label="Loading property dossier..." />;

  if (!property) {
    return (
      <View style={styles.screenCentered}>
        <Text style={styles.errorText}>{error || "Property not found."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: property.propertyName }} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadDossier();
            }}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header Dossier Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.flex}>
              <Text style={styles.title}>{property.propertyName}</Text>
              <Text style={styles.sub}>
                {property.propertyType} • {property.district}, {property.state}
              </Text>
            </View>
            <Badge label={property.status} variant="status" />
          </View>

          <View style={styles.actionGrid}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/properties/[id]/upload",
                  params: { id: property._id },
                })
              }
              style={styles.secondaryBtn}
            >
              <FileUp size={15} color={colors.textPrimary} />
              <Text style={styles.secondaryBtnText}>Upload Docs</Text>
            </Pressable>

            <Pressable onPress={() => setEditOpen(true)} style={styles.iconAction}>
              <Edit3 size={16} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              onPress={handleDeletePropertyPrompt}
              style={[styles.iconAction, styles.deleteAction]}
            >
              <Trash2 size={16} color={colors.highText} />
            </Pressable>
          </View>

          <Pressable
            disabled={analyzing || documents.length === 0}
            onPress={handleRunAnalysis}
            style={[
              styles.analyzeBtn,
              (analyzing || documents.length === 0) && styles.disabled,
            ]}
          >
            {analyzing ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Play size={15} color={colors.white} />
            )}
            <Text style={styles.analyzeText}>
              {analyzing
                ? "Running OCR & Analysis..."
                : "Run Due Diligence Analysis"}
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Tabs */}
        <View style={styles.tabRow}>
          {[
            { key: "documents" as DetailTab, label: `Docs (${documents.length})` },
            { key: "analyses" as DetailTab, label: `Analyses (${analyses.length})` },
            { key: "overview" as DetailTab, label: "Metadata" },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeTab === "documents" ? (
          documents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No documents uploaded yet</Text>
              <Text style={styles.emptySub}>
                Tap Upload Docs to add Sale Deeds, ECs, or land records.
              </Text>
            </View>
          ) : (
            documents.map((doc) => (
              <DocumentCard
                key={doc._id}
                document={doc}
                selected={selectedDocIds.includes(doc._id)}
                busyAction={busyDoc?.id === doc._id ? busyDoc.action : null}
                onToggleSelect={toggleSelect}
                onExtract={handleExtract}
                onInspect={handleInspect}
                onDownload={handleDownload}
                onDelete={handleDeleteDoc}
              />
            ))
          )
        ) : null}

        {activeTab === "analyses" ? (
          analyses.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No analyses run yet</Text>
              <Text style={styles.emptySub}>
                Run Due Diligence Analysis after uploading documents.
              </Text>
            </View>
          ) : (
            analyses.map((a) => (
              <Pressable
                key={a._id}
                onPress={() =>
                  router.push({
                    pathname: "/analyses/[id]",
                    params: { id: a._id },
                  })
                }
                style={styles.analysisCard}
              >
                <View style={styles.headerTop}>
                  <Text style={styles.monoTitle}>{a.analysisNumber}</Text>
                  <Badge
                    label={
                      a.riskLevel
                        ? `${a.riskScore}/100 ${a.riskLevel}`
                        : a.analysisStatus
                    }
                    variant={a.riskLevel ? "risk" : "status"}
                  />
                </View>
                <Text style={styles.sub}>
                  {a.totalFindings} finding(s) • {formatDateTime(a.createdAt)}
                </Text>
              </Pressable>
            ))
          )
        ) : null}

        {activeTab === "overview" ? (
          <View style={styles.metaCard}>
            {[
              ["Full Address", property.fullAddress],
              ["City / Locality", [property.locality, property.city].filter(Boolean).join(", ") || "—"],
              ["District / State", `${property.district}, ${property.state}`],
              ["PIN Code", property.pincode || "—"],
              ["Supplied Owner", property.currentOwnerName || "—"],
              ["Area", property.area ? `${property.area} ${property.areaUnit || ""}` : "—"],
              ["Survey Number", property.surveyNumber || "—"],
              ["Plot Number", property.plotNumber || "—"],
              ["Khata Number", property.khataNumber || "—"],
              ["Khasra Number", property.khasraNumber || "—"],
              ["Khatian Number", property.khatianNumber || "—"],
              ["Notes", property.description || "—"],
            ].map(([label, val]) => (
              <View key={label} style={styles.metaRow}>
                <Text style={styles.metaLabel}>{label}</Text>
                <Text style={styles.metaVal}>{val}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <ExtractionModal
        visible={inspection.visible}
        documentName={inspection.documentName}
        extractions={inspection.extractions}
        onClose={() => setInspection((p) => ({ ...p, visible: false }))}
      />

      <Modal visible={editOpen} animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Property</Text>
            <Pressable onPress={() => setEditOpen(false)} style={styles.closeBtn}>
              <X size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            <PropertyForm
              initialValues={property}
              onSubmit={handleSaveEdit}
              submitLabel="Save Changes"
              loading={editSaving}
              error={editError}
              fieldErrors={editFieldErrors}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  screenCentered: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  flex: { flex: 1 },
  headerCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  monoTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    fontFamily: "monospace",
  },
  sub: { fontSize: typography.fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  actionGrid: { flexDirection: "row", gap: spacing.sm },
  secondaryBtn: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  iconAction: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteAction: {
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
  },
  analyzeBtn: {
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  analyzeText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  disabled: { opacity: 0.55 },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  tabRow: { flexDirection: "row", gap: spacing.sm },
  tabBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  tabText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  emptySub: {
    marginTop: 4,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
  analysisCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: 4,
  },
  metaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  metaRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  metaLabel: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  metaVal: {
    marginTop: 2,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  modalSafe: { flex: 1, backgroundColor: colors.canvas },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  modalTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
});
