import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export const ONBOARDING_STORAGE_KEY = "pg_onboarding_seen";

export const hasSeenOnboarding = async (): Promise<boolean> => {
  if (Platform.OS === "web") {
    try {
      return globalThis.localStorage?.getItem(ONBOARDING_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }
  try {
    const value = await SecureStore.getItemAsync(ONBOARDING_STORAGE_KEY);
    return value === "true";
  } catch {
    return false;
  }
};

export const markOnboardingSeen = async (): Promise<void> => {
  if (Platform.OS === "web") {
    try {
      globalThis.localStorage?.setItem(ONBOARDING_STORAGE_KEY, "true");
    } catch {
      // ignore storage errors on web
    }
    return;
  }
  try {
    await SecureStore.setItemAsync(ONBOARDING_STORAGE_KEY, "true");
  } catch {
    // ignore secure store errors
  }
};

export const resetOnboardingSeen = async (): Promise<void> => {
  if (Platform.OS === "web") {
    try {
      globalThis.localStorage?.removeItem(ONBOARDING_STORAGE_KEY);
    } catch {
      // ignore storage errors on web
    }
    return;
  }
  try {
    await SecureStore.deleteItemAsync(ONBOARDING_STORAGE_KEY);
  } catch {
    // ignore secure store errors
  }
};
