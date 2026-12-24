import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light'

interface UiState {
  theme: Theme
  setTheme: (t: Theme) => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
  logOpen: boolean
  setLogOpen: (v: boolean) => void
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      theme: 'dark',
      setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        set({ theme })
      },
      sidebarOpen: false,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      logOpen: false,
      setLogOpen: (logOpen) => set({ logOpen }),
    }),
    {
      name: 'fittrack.ui',
      partialize: (s) => ({ theme: s.theme }),
      onRehydrateStorage: () => (s) => {
        document.documentElement.classList.toggle('dark', (s?.theme ?? 'dark') === 'dark')
      },
    },
  ),
)
