import { Redirect } from "expo-router";
import { useAppStore } from "../stores/appStore";

export default function HomeRedirect() {
  const isOnboarded = useAppStore((state) => state.isOnboarded);

  if (isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/onboarding" />;
}
