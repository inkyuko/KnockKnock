import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAppStore } from "../stores/appStore";

export function useRoleGuard(requiredRole?: "parent" | "kid") {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const isOnboarded = useAppStore((state) => state.isOnboarded);
  const router = useRouter();

  useEffect(() => {
    if (!isOnboarded || !activeProfile) {
      router.replace("/onboarding");
      return;
    }

    if (requiredRole && activeProfile.role !== requiredRole) {
      router.replace("/(tabs)");
      return;
    }
  }, [activeProfile, isOnboarded, requiredRole, router]);

  return {
    activeProfile,
    hasAccess: !requiredRole || activeProfile?.role === requiredRole,
    isOnboarded,
  };
}
