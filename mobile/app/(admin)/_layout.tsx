import React from "react";
import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/hooks/useAuth";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors } from "../../src/theme/tokens";

export default function AdminStackLayout() {
  const { loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) return <ScreenLoader label="Verifying admin access..." />;
  if (!isAuthenticated) return <Redirect href="/(auth)/admin-login" />;
  if (!isAdmin) return <Redirect href="/(tabs)/dashboard" />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: "600", fontSize: 16 },
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="dashboard" options={{ title: "Admin Console" }} />
      <Stack.Screen name="users" options={{ title: "User Management" }} />
      <Stack.Screen name="properties" options={{ title: "Property Management" }} />
      <Stack.Screen name="documents" options={{ title: "Document Management" }} />
      <Stack.Screen name="analyses" options={{ title: "AI Analyses & Jobs" }} />
      <Stack.Screen name="findings" options={{ title: "Findings Monitoring" }} />
      <Stack.Screen name="reports" options={{ title: "Reports Management" }} />
      <Stack.Screen name="system" options={{ title: "System Monitoring" }} />
      <Stack.Screen name="activity-logs" options={{ title: "Activity Logs" }} />
      <Stack.Screen name="settings" options={{ title: "Admin Settings" }} />
    </Stack>
  );
}
