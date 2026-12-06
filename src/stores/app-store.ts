import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizeLanguage, type Language } from "@/lib/i18n";

interface AppState {
  // User preferences
  timezone: string;
  language: Language;
  defaultProfileId: string | null;

  // UI state
  sidebarOpen: boolean;

  // Actions
  setTimezone: (timezone: string) => void;
  setLanguage: (language: Language) => void;
  setDefaultProfileId: (profileId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: "en",
      defaultProfileId: null,
      sidebarOpen: true,

      setTimezone: (timezone) => set({ timezone }),
      setLanguage: (language) => set({ language }),
      setDefaultProfileId: (profileId) => set({ defaultProfileId: profileId }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: "latewiz-app",
      partialize: (state) => ({
        timezone: state.timezone,
        language: state.language,
        defaultProfileId: state.defaultProfileId,
      }),
      merge: (persistedState, currentState) => {
        const preferences = persistedState as Partial<AppState> | undefined;
        return {
          ...currentState,
          ...preferences,
          language: normalizeLanguage(preferences?.language),
        };
      },
    }
  )
);
