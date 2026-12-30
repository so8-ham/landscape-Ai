import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { Eye, EyeOff, ShieldCheck } from "lucide-react-native";
import { useAuth } from "../../src/hooks/useAuth";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../../src/utils/formatters";
import type { AccountType, UserRole } from "../../src/types/models";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "USER", label: "Normal User" },
  { value: "ADMIN", label: "Main Admin" },
  { value: "SUPER_ADMIN", label: "Super Admin" },
];

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("INDIVIDUAL");
  const [businessName, setBusinessName] = useState("");
  const [role, setRole] = useState<UserRole>("USER");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    setError("");
    setFieldErrors({});

    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Enter your name, valid email, and password (min 6 characters).");
      return;
    }

    if (accountType === "BUSINESS" && !businessName.trim()) {
      setError("Business / Firm Name is required for Business accounts.");
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        accountType,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(accountType === "BUSINESS"
          ? { businessName: businessName.trim(), role }
          : {}),
      });
      const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
      router.replace(isAdmin ? "/(admin)/dashboard" : "/(tabs)/dashboard");
    } catch (err) {
      setError(extractErrorMessage(err, "Registration failed."));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <ShieldCheck size={20} color={colors.white} />
            </View>
            <View>
              <Text style={styles.brandTitle}>PropertyGuard AI</Text>
              <Text style={styles.brandSub}>Create Workspace</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Create your account</Text>
            <Text style={styles.subheading}>
              Choose an individual or business workspace for document audits.
            </Text>

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            ) : null}

            {/* Account Type */}
            <View style={styles.field}>
              <Text style={styles.label}>Account Type</Text>
              <View style={styles.segmentRow}>
                {(["INDIVIDUAL", "BUSINESS"] as AccountType[]).map((type) => {
                  const active = accountType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setAccountType(type)}
                      style={[styles.segmentBtn, active && styles.segmentActive]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          active && styles.segmentTextActive,
                        ]}
                      >
                        {type === "INDIVIDUAL" ? "Individual" : "Business"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.helperText}>
                {accountType === "INDIVIDUAL"
                  ? "Individual accounts sign in directly as Main Admin."
                  : "Select your Business workspace role below."}
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Rohan Chatterjee"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
              />
              {fieldErrors.name ? (
                <Text style={styles.fieldError}>{fieldErrors.name}</Text>
              ) : null}
            </View>

            {accountType === "BUSINESS" ? (
              <>
                <View style={styles.field}>
                  <Text style={styles.label}>Business / Firm Name</Text>
                  <TextInput
                    value={businessName}
                    onChangeText={setBusinessName}
                    placeholder="Meridian Property Advisors"
                    placeholderTextColor={colors.textSubtle}
                    style={styles.input}
                  />
                  {fieldErrors.businessName ? (
                    <Text style={styles.fieldError}>
                      {fieldErrors.businessName}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Business Account Role</Text>
                  <View style={styles.roleRow}>
                    {ROLE_OPTIONS.map((opt) => {
                      const active = role === opt.value;
                      return (
                        <Pressable
                          key={opt.value}
                          onPress={() => setRole(opt.value)}
                          style={[
                            styles.roleBtn,
                            active && styles.segmentActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.roleBtnText,
                              active && styles.segmentTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="name@company.com"
                placeholderTextColor={colors.textSubtle}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                style={styles.input}
              />
              {fieldErrors.email ? (
                <Text style={styles.fieldError}>{fieldErrors.email}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone Number (Optional)</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 9876543210"
                placeholderTextColor={colors.textSubtle}
                keyboardType="phone-pad"
                style={styles.input}
              />
              {fieldErrors.phone ? (
                <Text style={styles.fieldError}>{fieldErrors.phone}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={colors.textSubtle}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={[styles.input, styles.passwordInput]}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  {showPassword ? (
                    <EyeOff size={18} color={colors.textMuted} />
                  ) : (
                    <Eye size={18} color={colors.textMuted} />
                  )}
                </Pressable>
              </View>
              {fieldErrors.password ? (
                <Text style={styles.fieldError}>{fieldErrors.password}</Text>
              ) : null}
            </View>

            <Pressable
              onPress={handleRegister}
              disabled={loading}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
                loading && styles.buttonDisabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : null}
              <Text style={styles.primaryButtonText}>
                {loading ? "Creating account..." : "Create Account"}
              </Text>
            </Pressable>

            <Text style={styles.footerText}>
              Already registered?{" "}
              <Link href="/(auth)/login" style={styles.linkText}>
                Sign in
              </Link>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.xl,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  brandSub: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
  },
  heading: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  subheading: {
    marginTop: 4,
    marginBottom: spacing.lg,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  errorBanner: {
    backgroundColor: colors.highBg,
    borderWidth: 1,
    borderColor: colors.highBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    color: colors.highText,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  field: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  helperText: {
    marginTop: 6,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  segmentRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  segmentText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  roleRow: {
    flexDirection: "row",
    gap: 6,
  },
  roleBtn: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  roleBtnText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
    textAlign: "center",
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
  passwordWrap: {
    position: "relative",
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 44,
  },
  eyeButton: {
    position: "absolute",
    right: 0,
    height: touchTarget.minHeight,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldError: {
    marginTop: 4,
    fontSize: typography.fontSize.xs,
    color: colors.highText,
  },
  primaryButton: {
    minHeight: touchTarget.minHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    marginTop: spacing.sm,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  footerText: {
    marginTop: spacing.lg,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
  linkText: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
