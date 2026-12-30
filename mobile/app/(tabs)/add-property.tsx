import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { useRouter } from "expo-router";
import { createProperty, type PropertyPayload } from "../../src/services/propertyService";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../../src/utils/formatters";
import { PropertyForm } from "../../src/components/property/PropertyForm";
import { colors, spacing, typography } from "../../src/theme/tokens";

export default function AddPropertyScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (payload: PropertyPayload) => {
    setError("");
    setFieldErrors({});
    setLoading(true);
    try {
      const created = await createProperty(payload);
      router.push({ pathname: "/properties/[id]", params: { id: created._id } });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create property."));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.subtitle}>
          Enter property details before uploading legal and revenue documents.
        </Text>
        <PropertyForm
          onSubmit={handleSubmit}
          submitLabel="Create Property Dossier"
          loading={loading}
          error={error}
          fieldErrors={fieldErrors}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
});
