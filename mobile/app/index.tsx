import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "../src/hooks/useAuth";
import { ScreenLoader } from "../src/components/common/Loader";
import { hasSeenOnboarding } from "../src/utils/onboardingStorage";

export default function IndexScreen() {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [onboardingSeen, setOnboardingSeen] = useState(false);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const seen = await hasSeenOnboarding();
      if (active) {
        setOnboardingSeen(seen);
        setOnboardingChecked(true);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !onboardingChecked) {
    return <ScreenLoader label="Verifying session..." />;
  }

  if (isAuthenticated) {
    return <Redirect href={isAdmin ? "/(admin)/dashboard" : "/(tabs)/dashboard"} />;
  }

  if (!onboardingSeen) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(auth)/login" />;
}
