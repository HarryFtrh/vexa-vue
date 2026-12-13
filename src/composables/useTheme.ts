import { useThemeStore } from '@/stores/theme';

export function useTheme() {
  const store = useThemeStore();

  return {
    theme: store.theme,
    resetTheme: store.resetTheme,
    toggleSidebar: store.toggleSidebar,
    cycleMode: store.cycleMode
  };
}
