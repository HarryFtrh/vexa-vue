<script setup lang="ts">
import { computed } from 'vue';
import { Command, Moon, Sun } from '@lucide/vue';
import { useThemeStore } from '@/stores';

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    brandLabel?: string;
    illustration?: string;
    headline?: string;
    caption?: string;
    maxWidth?: 'sm' | 'md';
  }>(),
  {
    subtitle: '',
    brandLabel: 'Vexa',
    illustration: '',
    headline: '',
    caption: '',
    maxWidth: 'sm'
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.theme.mode === 'dark');
</script>

<template>
  <div
    class="bg-body text-foreground relative flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6"
  >
    <!-- Quiet Theme Switcher -->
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

    <div class="vexa-page-enter w-full" :class="maxWidth === 'md' ? 'max-w-[440px]' : 'max-w-[400px]'">
      <!-- Minimal Brand Mark -->
      <div class="mb-6 flex items-center justify-center gap-2.5">
        <div class="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
          <slot name="logo-icon">
            <Command :size="16" />
          </slot>
        </div>
        <span class="text-base font-bold tracking-tight">{{ brandLabel }}</span>
      </div>

      <!-- Clean Centered Auth Card -->
      <div class="vexa-card rounded-2xl p-6 sm:p-8">
        <div class="mb-6">
          <h1 class="text-xl font-semibold tracking-tight">{{ title }}</h1>
          <p v-if="subtitle" class="text-muted mt-1 text-[13px] leading-relaxed">
            {{ subtitle }}
          </p>
        </div>

        <div class="space-y-5">
          <slot />
        </div>
      </div>

      <!-- Quiet Footer -->
      <div v-if="$slots.footer" class="text-secondary mt-5 text-center text-xs">
        <slot name="footer" />
      </div>
      <p class="text-muted mt-6 text-center text-[11px]">&copy; 2026 {{ brandLabel }}</p>
    </div>
  </div>
</template>
