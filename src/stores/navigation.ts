import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { NAVIGATION_GROUPS } from '@/data';
import { loadLocale, saveLocale } from '@/sdk';
import { setAutoTranslateLocale } from '@/utils/theme';
import { useAbilityStore } from './ability';

export const useNavigationStore = defineStore(
  'navigation',
  () => {
    const abilityStore = useAbilityStore();

    const expandedGroups = ref<Record<string, boolean>>({ Dashboards: true });
    const mobileMenuOpen = ref(false);
    const searchOpen = ref(false);
    const shortcutsOpen = ref(false);
    const locale = ref<'id' | 'en'>(loadLocale());

    watch(locale, (next) => {
      saveLocale(next);
      setAutoTranslateLocale(next);
    });

    const canAccessItem = (item: { action?: string; subject?: string; permission?: string }): boolean => {
      if (item.action && item.subject) return abilityStore.can(item.action, item.subject);
      if (item.permission) return abilityStore.can(item.permission);
      return true;
    };

    const visibleNavGroups = computed(() =>
      NAVIGATION_GROUPS.map((group) => ({
        ...group,
        items: group.items
          .filter(canAccessItem)
          .map((item) => (item.children ? { ...item, children: item.children.filter(canAccessItem) } : item))
          .filter((item) => !item.children || item.children.length > 0)
      })).filter((group) => group.items.length > 0)
    );

    const allRoutes = computed(() => {
      const list: Array<{ title: string; to: string; group: string }> = [];
      for (const group of visibleNavGroups.value) {
        const label = group.heading ?? 'Dashboards';
        for (const item of group.items) {
          if (item.to) list.push({ title: item.title, to: item.to, group: label });
          if (item.children) {
            for (const child of item.children) {
              list.push({ title: `${item.title} / ${child.title}`, to: child.to, group: label });
            }
          }
        }
      }
      return list;
    });

    const toggleGroup = (title: string) => {
      expandedGroups.value[title] = !expandedGroups.value[title];
    };

    const toggleLocale = () => {
      locale.value = locale.value === 'id' ? 'en' : 'id';
    };

    const closeOverlays = () => {
      mobileMenuOpen.value = false;
      searchOpen.value = false;
    };

    return {
      expandedGroups,
      mobileMenuOpen,
      searchOpen,
      shortcutsOpen,
      locale,
      visibleNavGroups,
      allRoutes,
      toggleGroup,
      toggleLocale,
      closeOverlays
    };
  },
  {
    persist: {
      key: 'vexa-navigation-v1',
      pick: ['expandedGroups', 'locale']
    }
  }
);
