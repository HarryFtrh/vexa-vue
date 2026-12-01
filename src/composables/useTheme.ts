import { reactive, watch } from 'vue';
import { DEFAULT_THEME_CONFIG, applyThemeConfig, loadThemeConfig, type ThemeConfig } from '@/utils/theme';

const state = reactive<ThemeConfig>(loadThemeConfig());
applyThemeConfig(state);

watch(
  state,
  (val) => {
    applyThemeConfig(val);
  },
  { deep: true }
);

export function useTheme() {
  const resetTheme = () => {
    Object.assign(state, DEFAULT_THEME_CONFIG);
  };

  const toggleSidebar = () => {
    state.sidebarCollapsed = !state.sidebarCollapsed;
  };

  const cycleMode = () => {
    const order: ThemeConfig['mode'][] = ['light', 'dark', 'semi-dark'];
    const idx = order.indexOf(state.mode);
    state.mode = order[(idx + 1) % order.length];
  };

  return {
    theme: state,
    resetTheme,
    toggleSidebar,
    cycleMode
  };
}
