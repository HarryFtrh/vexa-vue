<script setup lang="ts">
import { computed } from 'vue';
import { Activity, Command, Moon, ShieldCheck, Sun } from '@lucide/vue';
import { useThemeStore } from '@/stores';

const props = withDefaults(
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
    illustration: '/illustrations/auth-showcase.webp',
    headline: 'Calm control for complex operations.',
    caption: 'Analytics, billing, and team management in one clean workspace.',
    maxWidth: 'sm'
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.theme.mode === 'dark');

const resolvedIllustration = computed(() =>
  props.illustration.startsWith('/')
    ? `${import.meta.env.BASE_URL}${props.illustration.slice(1)}`
    : props.illustration
);
</script>

<template>
  <div class="bg-body text-foreground grid min-h-screen grid-cols-1 lg:grid-cols-12">
    <!-- Atmospheric Editorial Showcase Left Panel -->
    <div
      class="vexa-auth-mesh border-border/80 relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:col-span-7 lg:flex xl:p-14"
    >
      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div
            class="bg-primary-gradient text-primary-foreground shadow-brand flex h-9 w-9 items-center justify-center rounded-xl"
          >
            <slot name="logo-icon">
              <Command :size="17" />
            </slot>
          </div>
          <span class="text-base font-bold tracking-tight">{{ brandLabel }}</span>
          <span
            class="border-border/80 bg-card/80 text-secondary rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm"
          >
            Enterprise Suite
          </span>
        </div>
        <span class="text-muted font-mono text-[11px]">Workspace Console</span>
      </div>

      <div class="relative z-10 mx-auto my-auto w-full max-w-lg space-y-6 py-8">
        <!-- Glassmorphic Framed Artwork + Floating Trust Pills -->
        <div class="relative">
          <div
            class="bg-card/75 overflow-hidden rounded-2xl border border-white/15 p-2 shadow-2xl backdrop-blur-md"
          >
            <img
              :src="resolvedIllustration"
              :alt="title"
              class="aspect-[4/3] w-full rounded-xl object-cover"
            />
          </div>

          <div class="mt-3.5 flex flex-wrap items-center gap-2.5">
            <div
              class="border-border/80 bg-card/85 shadow-subtle inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              <Activity class="text-success" :size="13" />
              <span class="font-mono-num text-foreground font-semibold">99.99%</span>
              <span class="text-secondary">Uptime SLA</span>
            </div>
            <div
              class="border-border/80 bg-card/85 shadow-subtle inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              <ShieldCheck class="text-primary" :size="13" />
              <span class="text-foreground font-semibold">SOC 2 &middot; RBAC Ready</span>
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <h2 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">{{ headline }}</h2>
          <p class="text-secondary text-sm leading-relaxed">{{ caption }}</p>
        </div>
      </div>

      <div class="text-muted relative z-10 flex items-center justify-between text-[11px]">
        <span>&copy; 2026 Vexa Systems</span>
        <span class="font-mono">SSO &middot; Passkey &middot; Audit Trail</span>
      </div>
    </div>

    <!-- Right Auth Form Panel -->
    <div class="bg-card relative flex items-center justify-center p-6 sm:p-12 lg:col-span-5">
      <!-- Quick Theme Toggle -->
      <button
        type="button"
        class="vexa-btn-press vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
        :title="isDark ? 'Switch theme mode' : 'Switch theme mode'"
        aria-label="Toggle theme"
        @click="themeStore.cycleMode()"
      >
        <Sun v-if="isDark" :size="17" />
        <Moon v-else :size="17" />
      </button>

      <div class="vexa-page-enter w-full space-y-6" :class="maxWidth === 'md' ? 'max-w-md' : 'max-w-[400px]'">
        <div class="flex items-center gap-2.5 lg:hidden">
          <div
            class="bg-primary-gradient text-primary-foreground shadow-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          >
            <slot name="logo-icon">
              <Command :size="17" />
            </slot>
          </div>
          <span class="text-base font-bold tracking-tight">{{ brandLabel }}</span>
        </div>

        <div>
          <h1 class="text-2xl font-bold tracking-tight">{{ title }}</h1>
          <p v-if="subtitle" class="text-secondary mt-1.5 text-[13px] leading-relaxed">
            {{ subtitle }}
          </p>
        </div>

        <slot />

        <div v-if="$slots.footer" class="text-secondary pt-1 text-center text-xs">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>
