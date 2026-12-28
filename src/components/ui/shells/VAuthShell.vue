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
    headline: 'Billing, analytics, and your team in one workspace.',
    caption: 'Used by finance and operations teams across Indonesia.',
    maxWidth: 'sm'
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.theme.mode === 'dark');

const kpis = [
  { label: 'Revenue', value: '$84.2k' },
  { label: 'Invoices', value: '1,284' },
  { label: 'Overdue', value: '$3.1k' }
];

const chartBars = [38, 52, 44, 68, 58, 80, 72, 92, 66, 84];
</script>

<template>
  <div class="text-foreground grid min-h-screen md:grid-cols-2">
    <!-- Left Product Preview Panel -->
    <aside class="border-border bg-body hidden flex-col justify-between border-r p-8 md:flex lg:p-10">
      <div class="flex items-center gap-2">
        <div class="bg-primary text-primary-foreground grid h-7 w-7 place-items-center rounded-lg">
          <slot name="logo-icon">
            <Command :size="15" />
          </slot>
        </div>
        <span class="text-[15px] font-bold tracking-tight">{{ brandLabel }}</span>
      </div>

      <div class="flex justify-center" aria-hidden="true">
        <div class="border-border bg-card shadow-surface w-full max-w-md overflow-hidden rounded-xl border">
          <div class="border-border flex items-center justify-between border-b px-4 py-2.5 text-xs">
            <span class="font-semibold">Analytics</span>
            <span class="text-muted">Last 30 days</span>
          </div>
          <div class="grid grid-cols-3 gap-3 p-4">
            <div v-for="item in kpis" :key="item.label" class="border-border rounded-lg border p-2.5">
              <p class="text-muted text-xs">{{ item.label }}</p>
              <p class="font-mono-num mt-1 text-[15px] font-bold">{{ item.value }}</p>
            </div>
          </div>
          <div class="flex h-24 items-end gap-1.5 px-4 pb-4">
            <div
              v-for="(height, idx) in chartBars"
              :key="idx"
              class="bg-primary flex-1 rounded-t"
              :class="idx === 7 ? 'opacity-100' : 'opacity-35'"
              :style="{ height: `${height}%` }"
            />
          </div>
        </div>
      </div>

      <div>
        <p class="text-[17px] font-semibold tracking-tight">{{ headline }}</p>
        <p v-if="caption" class="text-muted mt-1.5 text-xs">{{ caption }}</p>
      </div>
    </aside>

    <!-- Right Form Panel -->
    <main class="bg-card relative flex items-center justify-center px-6 py-10">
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
