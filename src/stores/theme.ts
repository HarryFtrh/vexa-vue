import { reactive, watch } from 'vue';
import { defineStore } from 'pinia';
import { DEFAULT_THEME_CONFIG, applyThemeConfig, loadThemeConfig, type ThemeConfig } from '@/utils/theme';

export const useThemeStore = defineStore(
  'theme',
  () => {
    const theme = reactive<ThemeConfig>(loadThemeConfig());
    applyThemeConfig(theme);

    watch(
      theme,
      (val) => {
        applyThemeConfig(val);
      },
      { deep: true }
    );

    const resetTheme = () => {
      Object.assign(theme, DEFAULT_THEME_CONFIG);
    };

    const toggleSidebar = () => {
      theme.sidebarCollapsed = !theme.sidebarCollapsed;
    };

    const cycleMode = () => {
      const order: ThemeConfig['mode'][] = ['light', 'dark', 'semi-dark'];
      const idx = order.indexOf(theme.mode);
      theme.mode = order[(idx + 1) % order.length];
    };

    return {
      theme,
      resetTheme,
      toggleSidebar,
      cycleMode
    };
  },
  {
    persist: {
      key: 'vexa-theme-store-v1',
      pick: ['theme']
    }
  }
);
