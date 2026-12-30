import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, Tabs } from "expo-router";
import {
  Building2,
  FolderPlus,
  Home,
  User as UserIcon,
} from "lucide-react-native";

interface PillTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigateToTab: (routeKey: string) => void;
}
import { useAuth } from "../../src/hooks/useAuth";
import { ScreenLoader } from "../../src/components/common/Loader";
import { colors } from "../../src/theme/tokens";

const NAVY = "#0C1F38";

const TAB_CONFIG: Record<
  string,
  {
    label: string;
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  }
> = {
  dashboard: { label: "Home", Icon: Home },
  properties: { label: "Properties", Icon: Building2 },
  "add-property": { label: "Add", Icon: FolderPlus },
  profile: { label: "Profile", Icon: UserIcon },
};

function FloatingPillTabBar({ state, navigateToTab }: PillTabBarProps) {
  return (
    <View style={styles.tabBarOuter} pointerEvents="box-none">
      <View style={styles.tabBarPill}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_CONFIG[route.name] || {
            label: route.name,
            Icon: Home,
          };
          const IconComponent = meta.Icon;

          const onPress = () => {
            if (!isFocused) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={meta.label}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <IconComponent
                size={18}
                color={isFocused ? "#FFFFFF" : "#64748B"}
                strokeWidth={isFocused ? 2 : 1.7}
              />
              {isFocused ? (
                <Text style={styles.tabLabelActive}>{meta.label}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) return <ScreenLoader label="Loading workspace..." />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      tabBar={(props) => <FloatingPillTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: "600", fontSize: 16 },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Home",
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="properties"
        options={{
          title: "Properties",
        }}
      />
      <Tabs.Screen
        name="add-property"
        options={{
          title: "Add Property",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile & Settings",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    alignItems: "center",
  },
  tabBarPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#E5EAF2",
    shadowColor: "#0C1F38",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 6,
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 24,
  },
  tabItemActive: {
    backgroundColor: NAVY,
    paddingHorizontal: 18,
  },
  tabLabelActive: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
