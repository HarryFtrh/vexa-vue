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
    headline: 'Billing, analytics, and your team in one calm workspace.',
    caption: 'Built for finance and operations teams who value speed and clarity.',
    maxWidth: 'sm'
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.theme.mode === 'dark');
</script>

<template>
  <div class="text-foreground grid min-h-dvh md:grid-cols-2">
    <!-- Left Editorial Panel -->
    <aside
      class="hidden flex-col justify-between border-r border-white/10 bg-[#181b28] p-10 text-[#eef0fa] md:flex lg:p-14"
    >
      <div class="flex items-center gap-2.5">
        <div class="bg-primary text-primary-foreground grid h-8 w-8 place-items-center rounded-lg">
          <slot name="logo-icon">
            <Command :size="16" />
          </slot>
        </div>
        <span class="text-base font-bold tracking-tight text-white">{{ brandLabel }}</span>
      </div>

      <div class="max-w-md space-y-4">
        <blockquote class="text-2xl leading-snug font-semibold tracking-tight text-white lg:text-[28px]">
          &ldquo;{{ headline }}&rdquo;
        </blockquote>
        <p v-if="caption" class="text-sm leading-relaxed text-white/60">
          {{ caption }}
        </p>
      </div>

      <p class="text-xs text-white/40">&copy; 2026 {{ brandLabel }}</p>
    </aside>

    <!-- Right Form Panel -->
    <main class="bg-card relative flex items-center justify-center px-6 py-10 pt-16 md:pt-10">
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

      <div class="vexa-page-enter w-full" :class="maxWidth === 'md' ? 'max-w-[400px]' : 'max-w-[360px]'">
        <!-- Mobile-only Brand Mark -->
        <div class="mb-8 flex items-center gap-2 md:hidden">
          <div class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
            <slot name="logo-icon">
              <Command :size="15" />
            </slot>
          </div>
          <span class="text-[15px] font-bold tracking-tight">{{ brandLabel }}</span>
        </div>

        <div>
          <h1 class="text-[22px] font-semibold tracking-tight">{{ title }}</h1>
          <p v-if="subtitle" class="text-secondary mt-1 text-[13px]">{{ subtitle }}</p>
        </div>

        <div class="mt-6 space-y-5">
          <slot />
        </div>

        <div v-if="$slots.footer" class="text-secondary mt-6 text-center text-xs">
          <slot name="footer" />
        </div>
      </div>
    </main>
  </div>
</template>
