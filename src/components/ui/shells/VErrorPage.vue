<script setup lang="ts">
import { computed } from 'vue';
import { Command, Moon, Sun } from '@lucide/vue';
import { useThemeStore } from '@/stores';

withDefaults(
  defineProps<{
    code: string;
    badge?: string;
    title: string;
    description: string;
    illustration?: string;
    illustrationAlt?: string;
    tone?: 'primary' | 'warning' | 'danger';
    actionLabel?: string;
    actionTo?: string;
  }>(),
  {
    badge: '',
    illustration: '',
    illustrationAlt: '',
    tone: 'primary',
    actionLabel: 'Back to dashboard',
    actionTo: '/dashboards/analytics'
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.theme.mode === 'dark');
</script>

<template>
  <div
    class="bg-body text-foreground relative flex min-h-dvh flex-col items-center justify-center px-6 py-10 pt-16 sm:pt-10"
  >
    <!-- Top-Left Brand Mark -->
    <router-link to="/dashboards/analytics" class="absolute top-5 left-6 inline-flex items-center gap-2">
      <span class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
        <Command :size="15" />
      </span>
      <span class="text-[15px] font-bold tracking-tight">Vexa</span>
    </router-link>

    <!-- Top-Right Theme Switcher -->
    <button
      type="button"
      class="vexa-btn-press vexa-focus-ring text-muted hover:bg-subtle hover:text-foreground absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
      aria-label="Toggle theme"
      :title="`Theme: ${themeStore.theme.mode}`"
      @click="themeStore.cycleMode()"
    >
      <Sun v-if="isDark" :size="17" />
      <Moon v-else :size="17" />
    </button>

    <!-- Centered Flat Calm Column -->
    <div class="vexa-page-enter w-full max-w-[440px] space-y-5 text-center">
      <p class="font-mono-num text-muted text-[56px] leading-none font-bold tracking-tight opacity-55">
        {{ code }}
      </p>

      <div>
        <h1 class="text-[22px] font-semibold tracking-tight">{{ title }}</h1>
        <p class="text-secondary mt-1.5 text-[13px] leading-relaxed">
          {{ description }}
        </p>
      </div>

      <slot />

      <div v-if="actionLabel || $slots.actions" class="flex flex-wrap justify-center gap-2.5">
        <router-link
          v-if="actionLabel"
          :to="actionTo"
          class="vexa-btn-primary vexa-btn-press vexa-focus-ring inline-flex h-10 items-center justify-center rounded-lg px-4 text-[13px] font-semibold"
        >
          {{ actionLabel }}
        </router-link>
        <slot name="actions" />
      </div>

      <div v-if="$slots.footer" class="text-primary text-xs font-medium">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
