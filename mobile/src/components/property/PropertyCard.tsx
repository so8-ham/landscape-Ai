import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowRight, MapPin } from "lucide-react-native";
import { Badge } from "../common/Badge";
import { formatDate } from "../../utils/formatters";
import type { AnalysisSummaryRef, Property } from "../../types/models";
import { colors, radii, spacing, typography } from "../../theme/tokens";

interface PropertyCardProps {
  property: Property;
  onPress: (propertyId: string) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
}) => {
  const latest =
    property.latestAnalysisId && typeof property.latestAnalysisId === "object"
      ? (property.latestAnalysisId as AnalysisSummaryRef)
      : null;

  const identifiers = [
    property.surveyNumber ? `Sy: ${property.surveyNumber}` : null,
    property.plotNumber ? `Plot: ${property.plotNumber}` : null,
    property.khataNumber ? `Khata: ${property.khataNumber}` : null,
    property.khasraNumber ? `Khasra: ${property.khasraNumber}` : null,
    property.khatianNumber ? `Khatian: ${property.khatianNumber}` : null,
  ].filter(Boolean) as string[];

  return (
    <Pressable
      onPress={() => onPress(property._id)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.typeLabel}>{property.propertyType}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {property.propertyName}
          </Text>
        </View>
        <Badge label={property.status} variant="status" />
      </View>

      <View style={styles.locationRow}>
        <MapPin size={14} color={colors.textMuted} />
        <Text style={styles.locationText} numberOfLines={1}>
          {[property.city, property.district, property.state]
            .filter(Boolean)
            .join(", ")}
        </Text>
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaCol}>
          <Text style={styles.metaLabel}>Area</Text>
          <Text style={styles.metaValue}>
            {property.area
              ? `${property.area} ${property.areaUnit || ""}`.trim()
              : "Not specified"}
          </Text>
        </View>
        <View style={styles.metaCol}>
          <Text style={styles.metaLabel}>Supplied Owner</Text>
          <Text style={styles.metaValue} numberOfLines={1}>
            {property.currentOwnerName || "Not specified"}
          </Text>
        </View>
      </View>

      {identifiers.length > 0 ? (
        <View style={styles.idRow}>
          {identifiers.slice(0, 3).map((idText) => (
            <View key={idText} style={styles.idChip}>
              <Text style={styles.idChipText}>{idText}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.footerRow}>
        {latest && latest.riskScore !== null && latest.riskLevel ? (
          <Badge
            label={`Risk ${latest.riskScore}/100 (${latest.riskLevel})`}
            variant="risk"
          />
        ) : (
          <Text style={styles.dateText}>
            Added {formatDate(property.createdAt)}
          </Text>
        )}

        <View style={styles.openRow}>
          <Text style={styles.openText}>Open Dossier</Text>
          <ArrowRight size={14} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardPressed: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSubtle,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  headerTextWrap: { flex: 1 },
  typeLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: {
    marginTop: 2,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: spacing.sm,
  },
  locationText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  metaGrid: {
    flexDirection: "row",
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  metaCol: { flex: 1 },
  metaLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  metaValue: {
    marginTop: 2,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  idRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: spacing.md,
  },
  idChip: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  idChipText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    fontFamily: "monospace",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  dateText: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  openRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  openText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
});

export default PropertyCard;
