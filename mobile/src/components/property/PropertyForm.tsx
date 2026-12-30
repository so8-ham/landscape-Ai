import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  AREA_UNITS,
  OWNERSHIP_TYPES,
  PROPERTY_TYPES,
} from "../../utils/constants";
import type {
  AreaUnit,
  OwnershipType,
  Property,
  PropertyType,
} from "../../types/models";
import type { PropertyPayload } from "../../services/propertyService";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../theme/tokens";

interface PropertyFormProps {
  initialValues?: Partial<Property>;
  onSubmit: (payload: PropertyPayload) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export const PropertyForm: React.FC<PropertyFormProps> = ({
  initialValues = {},
  onSubmit,
  submitLabel = "Create Dossier",
  loading = false,
  error = "",
  fieldErrors = {},
}) => {
  const [propertyName, setPropertyName] = useState(
    initialValues.propertyName || ""
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialValues.propertyType || "Residential"
  );
  const [ownershipType, setOwnershipType] = useState<OwnershipType | "">(
    initialValues.ownershipType || ""
  );
  const [stateName, setStateName] = useState(initialValues.state || "");
  const [district, setDistrict] = useState(initialValues.district || "");
  const [city, setCity] = useState(initialValues.city || "");
  const [locality, setLocality] = useState(initialValues.locality || "");
  const [fullAddress, setFullAddress] = useState(
    initialValues.fullAddress || ""
  );
  const [pincode, setPincode] = useState(initialValues.pincode || "");
  const [surveyNumber, setSurveyNumber] = useState(
    initialValues.surveyNumber || ""
  );
  const [plotNumber, setPlotNumber] = useState(initialValues.plotNumber || "");
  const [khataNumber, setKhataNumber] = useState(
    initialValues.khataNumber || ""
  );
  const [khasraNumber, setKhasraNumber] = useState(
    initialValues.khasraNumber || ""
  );
  const [khatianNumber, setKhatianNumber] = useState(
    initialValues.khatianNumber || ""
  );
  const [area, setArea] = useState(
    initialValues.area !== null && initialValues.area !== undefined
      ? String(initialValues.area)
      : ""
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(
    initialValues.areaUnit || "Square Feet"
  );
  const [currentOwnerName, setCurrentOwnerName] = useState(
    initialValues.currentOwnerName || ""
  );
  const [description, setDescription] = useState(
    initialValues.description || ""
  );

  const handlePressSubmit = async () => {
    const parsedArea = area.trim() !== "" ? Number(area) : null;
    await onSubmit({
      propertyName: propertyName.trim(),
      propertyType,
      ownershipType: ownershipType || null,
      state: stateName.trim(),
      district: district.trim(),
      city: city.trim(),
      locality: locality.trim(),
      fullAddress: fullAddress.trim(),
      pincode: pincode.trim() || null,
      surveyNumber: surveyNumber.trim() || null,
      plotNumber: plotNumber.trim() || null,
      khataNumber: khataNumber.trim() || null,
      khasraNumber: khasraNumber.trim() || null,
      khatianNumber: khatianNumber.trim() || null,
      area: parsedArea !== null && Number.isFinite(parsedArea) ? parsedArea : null,
      areaUnit: parsedArea !== null && Number.isFinite(parsedArea) ? areaUnit : null,
      currentOwnerName: currentOwnerName.trim(),
      description: description.trim(),
    });
  };

  return (
    <View style={styles.container}>
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      ) : null}

      {/* Section 1: Classification */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Property Classification</Text>
        <Text style={styles.sectionSub}>
          Reference name, category, and supplied owner details.
        </Text>

        <Text style={styles.label}>Property Name *</Text>
        <TextInput
          value={propertyName}
          onChangeText={setPropertyName}
          placeholder="e.g., Salt Lake Sector V Plot 14"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />
        {fieldErrors.propertyName ? (
          <Text style={styles.fieldError}>{fieldErrors.propertyName}</Text>
        ) : null}

        <Text style={styles.label}>Property Type *</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {PROPERTY_TYPES.map((type) => {
            const active = propertyType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setPropertyType(type)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.label}>Ownership Type</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {OWNERSHIP_TYPES.map((type) => {
            const active = ownershipType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setOwnershipType(active ? "" : type)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.label}>Supplied Current Owner</Text>
        <TextInput
          value={currentOwnerName}
          onChangeText={setCurrentOwnerName}
          placeholder="Name as stated by seller"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />
      </View>

      {/* Section 2: Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Location Details</Text>

        <Text style={styles.label}>State / Union Territory *</Text>
        <TextInput
          value={stateName}
          onChangeText={setStateName}
          placeholder="e.g., West Bengal"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />
        {fieldErrors.state ? (
          <Text style={styles.fieldError}>{fieldErrors.state}</Text>
        ) : null}

        <Text style={styles.label}>District *</Text>
        <TextInput
          value={district}
          onChangeText={setDistrict}
          placeholder="e.g., North 24 Parganas"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />
        {fieldErrors.district ? (
          <Text style={styles.fieldError}>{fieldErrors.district}</Text>
        ) : null}

        <View style={styles.rowTwo}>
          <View style={styles.flexOne}>
            <Text style={styles.label}>City / Town</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="Kolkata"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
            />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.label}>PIN Code</Text>
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              placeholder="700091"
              placeholderTextColor={colors.textSubtle}
              keyboardType="number-pad"
              maxLength={6}
              style={[styles.input, styles.mono]}
            />
          </View>
        </View>
        {fieldErrors.pincode ? (
          <Text style={styles.fieldError}>{fieldErrors.pincode}</Text>
        ) : null}

        <Text style={styles.label}>Locality / Mouza / Village</Text>
        <TextInput
          value={locality}
          onChangeText={setLocality}
          placeholder="Sector V"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
        />

        <Text style={styles.label}>Full Property Address *</Text>
        <TextInput
          value={fullAddress}
          onChangeText={setFullAddress}
          placeholder="Complete street, plot, village/ward address"
          placeholderTextColor={colors.textSubtle}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={[styles.input, styles.textArea]}
        />
        {fieldErrors.fullAddress ? (
          <Text style={styles.fieldError}>{fieldErrors.fullAddress}</Text>
        ) : null}
      </View>

      {/* Section 3: Identifiers & Area */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Land Identifiers & Area</Text>
        <Text style={styles.sectionSub}>
          Optional — enter only the identifiers used in your state.
        </Text>

        <View style={styles.rowTwo}>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Survey Number</Text>
            <TextInput
              value={surveyNumber}
              onChangeText={setSurveyNumber}
              placeholder="104/2A"
              placeholderTextColor={colors.textSubtle}
              style={[styles.input, styles.mono]}
            />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Plot / Dag Number</Text>
            <TextInput
              value={plotNumber}
              onChangeText={setPlotNumber}
              placeholder="14"
              placeholderTextColor={colors.textSubtle}
              style={[styles.input, styles.mono]}
            />
          </View>
        </View>

        <View style={styles.rowTwo}>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Khata Number</Text>
            <TextInput
              value={khataNumber}
              onChangeText={setKhataNumber}
              placeholder="Optional"
              placeholderTextColor={colors.textSubtle}
              style={[styles.input, styles.mono]}
            />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Khasra Number</Text>
            <TextInput
              value={khasraNumber}
              onChangeText={setKhasraNumber}
              placeholder="Optional"
              placeholderTextColor={colors.textSubtle}
              style={[styles.input, styles.mono]}
            />
          </View>
        </View>

        <View style={styles.rowTwo}>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Khatian Number</Text>
            <TextInput
              value={khatianNumber}
              onChangeText={setKhatianNumber}
              placeholder="Optional"
              placeholderTextColor={colors.textSubtle}
              style={[styles.input, styles.mono]}
            />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.label}>Area</Text>
            <TextInput
              value={area}
              onChangeText={setArea}
              placeholder="2400"
              placeholderTextColor={colors.textSubtle}
              keyboardType="decimal-pad"
              style={styles.input}
            />
          </View>
        </View>

        <Text style={styles.label}>Area Unit</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {AREA_UNITS.map((unit) => {
            const active = areaUnit === unit;
            return (
              <Pressable
                key={unit}
                onPress={() => setAreaUnit(unit)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {unit}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.label}>Notes</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Optional background context"
          placeholderTextColor={colors.textSubtle}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
          style={[styles.input, styles.textAreaSmall]}
        />
      </View>

      <Pressable
        onPress={handlePressSubmit}
        disabled={loading}
        style={({ pressed }) => [
          styles.submitBtn,
          pressed && styles.submitBtnPressed,
          loading && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.white} />
        ) : null}
        <Text style={styles.submitText}>
          {loading ? "Saving..." : submitLabel}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing.lg, paddingBottom: spacing.xxl },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorBannerText: {
    color: colors.highText,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  section: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  sectionSub: {
    marginTop: 2,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  label: {
    marginTop: spacing.md,
    marginBottom: 6,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  input: {
    minHeight: touchTarget.minHeight,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: typography.fontSize.base,
    color: colors.textPrimary,
  },
  mono: { fontFamily: "monospace" },
  textArea: { minHeight: 84 },
  textAreaSmall: { minHeight: 68 },
  rowTwo: { flexDirection: "row", gap: spacing.md },
  flexOne: { flex: 1 },
  chipRow: { gap: spacing.sm, paddingVertical: 2 },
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
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  fieldError: {
    marginTop: 4,
    fontSize: typography.fontSize.xs,
    color: colors.highText,
  },
  submitBtn: {
    minHeight: touchTarget.minHeight + 2,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  submitBtnPressed: { backgroundColor: colors.primaryPressed },
  disabled: { opacity: 0.65 },
  submitText: {
    color: colors.white,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});

export default PropertyForm;
