"use client";

import { useState, useEffect } from "react";
import { useSettingsStore } from "@/store/settings";
import { Onboarding } from "@/components/onboarding";

export function OnboardingGate() {
  const onboardingDone = useSettingsStore(s => s.onboardingDone);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted || onboardingDone) return null;

  return <Onboarding onDone={() => {}} />;
}
