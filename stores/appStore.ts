import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProfile } from "../types/domain";

interface AppState {
  activeProfile: UserProfile | null;
  isOnboarded: boolean;
  setActiveProfile: (profile: UserProfile) => void;
  completeOnboarding: (profile: UserProfile) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeProfile: null,
      isOnboarded: false,
      setActiveProfile(profile) {
        set({ activeProfile: profile });
      },
      completeOnboarding(profile) {
        set({ activeProfile: profile, isOnboarded: true });
      },
      reset() {
        set({ activeProfile: null, isOnboarded: false });
      },
    }),
    {
      name: "knock-knock-app-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
