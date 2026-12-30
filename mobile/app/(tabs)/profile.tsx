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
import { useRouter } from "expo-router";
import { LogOut, ShieldCheck } from "lucide-react-native";
import { useAuth } from "../../src/hooks/useAuth";
import { changeUserPassword } from "../../src/services/authService";
import { setStoredToken } from "../../src/services/api";
import { extractErrorMessage } from "../../src/utils/formatters";
import { Badge } from "../../src/components/common/Badge";
import {
  colors,
  radii,
  spacing,
  touchTarget,
  typography,
} from "../../src/theme/tokens";

export default function ProfileScreen() {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const router = useRouter();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    setProfileMsg({ type: "", text: "" });
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim() || null,
        businessName: businessName.trim() || null,
      });
      setProfileMsg({ type: "success", text: "Profile updated." });
    } catch (err) {
      setProfileMsg({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || newPassword.length < 6) {
      setPwMsg({
        type: "error",
        text: "Enter current password and new password (min 6 chars).",
      });
      return;
    }
    setPwSaving(true);
    setPwMsg({ type: "", text: "" });
    try {
      const res = await changeUserPassword({ currentPassword, newPassword });
      if (res.token) {
        await setStoredToken(res.token);
      }
      setCurrentPassword("");
      setNewPassword("");
      setPwMsg({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setPwMsg({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout({ isAdminLogout: isAdmin });
    router.replace("/(auth)/login");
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
        {/* Account Summary */}
        <View style={styles.card}>
          <View style={styles.identityRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.name}>{user?.name}</Text>
              <Text style={styles.email}>{user?.email}</Text>
            </View>
            <Badge label={user?.role || "USER"} variant="status" />
          </View>

          {isAdmin ? (
            <Pressable
              onPress={() => router.push("/(admin)/dashboard")}
              style={styles.adminBtn}
            >
              <ShieldCheck size={16} color={colors.primary} />
              <Text style={styles.adminBtnText}>Open Admin Console</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Edit Profile */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Profile Details</Text>
          {profileMsg.text ? (
            <View
              style={[
                styles.feedback,
                profileMsg.type === "error"
                  ? styles.feedbackErr
                  : styles.feedbackOk,
              ]}
            >
              <Text
                style={
                  profileMsg.type === "error"
                    ? styles.feedbackErrText
                    : styles.feedbackOkText
                }
              >
                {profileMsg.text}
              </Text>
            </View>
          ) : null}

          <Text style={styles.label}>Full Name</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 9876543210"
            placeholderTextColor={colors.textSubtle}
            keyboardType="phone-pad"
            style={styles.input}
          />

          {user?.accountType === "BUSINESS" ? (
            <>
              <Text style={styles.label}>Business / Firm Name</Text>
              <TextInput
                value={businessName}
                onChangeText={setBusinessName}
                style={styles.input}
              />
            </>
          ) : null}

          <Pressable
            onPress={handleSaveProfile}
            disabled={profileSaving}
            style={styles.primaryBtn}
          >
            {profileSaving ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : null}
            <Text style={styles.primaryBtnText}>Save Profile</Text>
          </Pressable>
        </View>

        {/* Change Password */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          {pwMsg.text ? (
            <View
              style={[
                styles.feedback,
                pwMsg.type === "error" ? styles.feedbackErr : styles.feedbackOk,
              ]}
            >
              <Text
                style={
                  pwMsg.type === "error"
                    ? styles.feedbackErrText
                    : styles.feedbackOkText
                }
              >
                {pwMsg.text}
              </Text>
            </View>
          ) : null}

          <Text style={styles.label}>Current Password</Text>
          <TextInput
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            style={styles.input}
          />

          <Text style={styles.label}>New Password</Text>
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholder="Minimum 6 characters"
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />

          <Pressable
            onPress={handleChangePassword}
            disabled={pwSaving}
            style={styles.primaryBtn}
          >
            {pwSaving ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : null}
            <Text style={styles.primaryBtnText}>Update Password</Text>
          </Pressable>
        </View>

        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={16} color={colors.highText} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  flex: { flex: 1 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  name: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  email: { fontSize: typography.fontSize.xs, color: colors.textMuted },
  adminBtn: {
    marginTop: spacing.md,
    minHeight: touchTarget.minHeight,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  adminBtnText: {
    color: colors.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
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
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.textPrimary,
  },
  primaryBtn: {
    marginTop: spacing.lg,
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  feedback: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  feedbackOk: {
    backgroundColor: colors.lowBg,
    borderColor: colors.lowBorder,
  },
  feedbackErr: {
    backgroundColor: colors.highBg,
    borderColor: colors.highBorder,
  },
  feedbackOkText: { color: colors.lowText, fontSize: typography.fontSize.xs },
  feedbackErrText: { color: colors.highText, fontSize: typography.fontSize.xs },
  logoutBtn: {
    minHeight: touchTarget.minHeight,
    borderWidth: 1,
    borderColor: colors.highBorder,
    backgroundColor: colors.highBg,
    borderRadius: radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  logoutText: {
    color: colors.highText,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
