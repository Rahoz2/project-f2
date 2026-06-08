import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ThemePreference = 'system' | 'light' | 'dark';

type AppState = {
  commandOpen: boolean;
  density: 'comfortable' | 'compact';
  sidebarCollapsed: boolean;
  theme: ThemePreference;
  setCommandOpen: (open: boolean) => void;
  setDensity: (density: 'comfortable' | 'compact') => void;
  setTheme: (theme: ThemePreference) => void;
  toggleSidebar: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      commandOpen: false,
      density: 'comfortable',
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setDensity: (density) => set({ density }),
      setTheme: (theme) => set({ theme }),
      sidebarCollapsed: false,
      theme: 'system',
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: 'northstar-os-preferences',
      partialize: (state) => ({
        density: state.density,
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    },
  ),
);
