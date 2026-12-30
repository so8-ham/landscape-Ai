import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Download, ShieldCheck } from "lucide-react-native";
import {
  downloadAndShareReportPdf,
  getAnalysisById,
  getAnalysisFindings,
  prepareReport,
  type ReportMetadata,
} from "../../src/services/analysisService";
import { getPropertyById } from "../../src/services/propertyService";
import { useAuth } from "../../src/hooks/useAuth";
import {
  extractErrorMessage,
  formatDateTime,
  formatDocumentType,
} from "../../src/utils/formatters";
import { LEGAL_DISCLAIMER } from "../../src/utils/constants";
import type { Analysis, DocumentRecord, Finding, Property } from "../../src/types/models";
import { Badge } from "../../src/components/common/Badge";
import { ScreenLoader } from "../../src/components/common/Loader";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [reportMeta, setReportMeta] = useState<ReportMetadata | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const [meta, analysisRes, findingsRes] = await Promise.all([
          prepareReport(id),
          getAnalysisById(id),
          getAnalysisFindings(id),
        ]);
        setReportMeta(meta);
        setAnalysis(analysisRes.analysis);
        setFindings(findingsRes.findings || []);

        const propId =
          typeof analysisRes.analysis.propertyId === "object"
            ? analysisRes.analysis.propertyId._id
            : analysisRes.analysis.propertyId;
        if (propId) {
          const propRes = await getPropertyById(propId);
          setProperty(propRes.property);
        }
      } catch (err) {
        setError(extractErrorMessage(err, "Unable to load report."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!id || !analysis) return;
    setDownloading(true);
    setError("");
    try {
      await downloadAndShareReportPdf(id, analysis.analysisNumber);
    } catch (err) {
      const msg = extractErrorMessage(err, "PDF download failed.");
      setError(msg);
      Alert.alert("Download Failed", msg);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <ScreenLoader label="Preparing report preview..." />;

  if (!analysis) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || "Report unavailable."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Due Diligence Report" }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          disabled={downloading}
          onPress={handleDownloadPdf}
          style={[styles.downloadBtn, downloading && styles.disabled]}
        >
          {downloading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Download size={16} color={colors.white} />
          )}
          <Text style={styles.downloadBtnText}>
            {downloading ? "Downloading PDF..." : "Download & Share PDF Report"}
          </Text>
        </Pressable>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Dossier Sheet Preview */}
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.logoBox}>
              <ShieldCheck size={18} color={colors.white} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.sheetTitle}>PropertyGuard AI Brief</Text>
              <Text style={styles.sheetSub}>
                {reportMeta?.reportNumber || `REP-${analysis.analysisNumber}`}
              </Text>
              <Text style={styles.sheetDate}>
                {formatDateTime(reportMeta?.generatedAt || new Date())}
              </Text>
            </View>
          </View>

          <View style={styles.scoreBanner}>
            <View>
              <Text style={styles.eyebrow}>PROTOTYPE RISK SCORE</Text>
              <Text style={styles.scoreVal}>
                {analysis.riskScore ?? 0} / 100
              </Text>
            </View>
            <Badge
              label={`${analysis.riskLevel || "LOW"} RISK`}
              variant="risk"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Property Information</Text>
            <InfoRow label="Property" value={property?.propertyName || "—"} />
            <InfoRow
              label="Location"
              value={property ? `${property.district}, ${property.state}` : "—"}
            />
            <InfoRow
              label="Survey / Plot"
              value={
                [property?.surveyNumber, property?.plotNumber]
                  .filter(Boolean)
                  .join(" / ") || "—"
              }
            />
            <InfoRow
              label="Supplied Owner"
              value={property?.currentOwnerName || "—"}
            />
            <InfoRow label="Requested By" value={user?.email || "—"} />
          </View>

          {Array.isArray(analysis.documentIds) &&
          analysis.documentIds.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Analysed Documents ({analysis.documentIds.length})
              </Text>
              {analysis.documentIds.map((item, idx) => {
                const doc = item as Partial<DocumentRecord>;
                return (
                  <View key={doc._id || idx} style={styles.docRow}>
                    <Text style={styles.docName}>
                      {idx + 1}. {doc.documentName || "Document"}
                    </Text>
                    <Text style={styles.docSub}>
                      {formatDocumentType(doc.documentType)} • OCR{" "}
                      {doc.ocrStatus || "—"}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Analysis Summary</Text>
            <Text style={styles.bodyText}>{analysis.comparisonSummary}</Text>
            {analysis.aiSummary ? (
              <Text style={[styles.bodyText, { marginTop: 8 }]}>
                {analysis.aiSummary}
              </Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Findings ({findings.length})</Text>
            {findings.length === 0 ? (
              <Text style={styles.okText}>
                No discrepancies or missing-document flags detected.
              </Text>
            ) : (
              findings.map((f, idx) => (
                <View key={f._id || idx} style={styles.findingItem}>
                  <View style={styles.findingTop}>
                    <Text style={styles.findingTitle}>
                      {idx + 1}. {f.title}
                    </Text>
                    <Badge
                      label={`${f.severity} +${f.scoreContribution ?? 0}`}
                      variant="risk"
                    />
                  </View>
                  <Text style={styles.bodyText}>{f.description}</Text>
                  {f.recommendation ? (
                    <Text style={styles.recText}>
                      Action: {f.recommendation}
                    </Text>
                  ) : null}
                </View>
              ))
            )}
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerTitle}>Legal Disclaimer</Text>
            <Text style={styles.disclaimerBody}>
              {reportMeta?.disclaimer || LEGAL_DISCLAIMER}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const InfoRow: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  downloadBtn: {
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  downloadBtnText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  disabled: { opacity: 0.65 },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: { color: colors.highText, fontSize: typography.fontSize.sm },
  sheet: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
  },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  sheetSub: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    color: colors.textSecondary,
  },
  sheetDate: { fontSize: 10, color: colors.textMuted },
  scoreBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textMuted,
  },
  scoreVal: {
    marginTop: 2,
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  section: { gap: spacing.xs },
  sectionTitle: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 4,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    gap: spacing.md,
  },
  infoLabel: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  infoValue: {
    flex: 1,
    textAlign: "right",
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  docRow: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  docName: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  docSub: { fontSize: 10, color: colors.textMuted },
  bodyText: {
    fontSize: typography.fontSize.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  okText: { fontSize: typography.fontSize.xs, color: colors.lowText },
  findingItem: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: 4,
    marginTop: 4,
  },
  findingTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  findingTitle: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  recText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
  disclaimerBox: {
    backgroundColor: colors.criticalBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  disclaimerTitle: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.criticalText,
    marginBottom: 4,
  },
  disclaimerBody: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.criticalText,
  },
});
