<script setup lang="ts">
import { computed } from 'vue';
import { Command } from '@lucide/vue';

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

const resolvedIllustration = computed(() =>
  props.illustration.startsWith('/')
    ? `${import.meta.env.BASE_URL}${props.illustration.slice(1)}`
    : props.illustration
);
</script>

<template>
  <div class="bg-body text-foreground grid min-h-screen grid-cols-1 lg:grid-cols-12">
    <!-- Editorial Showcase Left Panel -->
    <div
      class="bg-body border-border hidden flex-col justify-between border-r p-10 lg:col-span-7 lg:flex xl:p-14"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
            <slot name="logo-icon">
              <Command :size="16" />
            </slot>
          </div>
          <span class="text-sm font-bold tracking-tight">{{ brandLabel }}</span>
          <span
            class="border-border text-muted bg-card rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
          >
            v2.2
          </span>
        </div>
        <span class="text-muted font-mono text-[11px]">Enterprise Console</span>
      </div>

      <div class="mx-auto my-auto w-full max-w-lg space-y-6 py-8">
        <div class="border-border bg-card overflow-hidden rounded-2xl border">
          <img :src="resolvedIllustration" :alt="title" class="aspect-[4/3] w-full object-cover" />
        </div>
        <div class="space-y-2">
          <h2 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">{{ headline }}</h2>
          <p class="text-secondary text-sm leading-relaxed">{{ caption }}</p>
        </div>
      </div>

      <div class="text-muted flex items-center justify-between text-[11px]">
        <span>&copy; 2026 Vexa Systems</span>
        <span class="font-mono">SOC 2 Type II &middot; SSO Ready</span>
      </div>
    </div>

    <!-- Right Auth Form Panel -->
    <div class="bg-card flex items-center justify-center p-6 sm:p-12 lg:col-span-5">
      <div class="vexa-page-enter w-full space-y-6" :class="maxWidth === 'md' ? 'max-w-md' : 'max-w-sm'">
        <div class="flex items-center gap-2 lg:hidden">
          <div
            class="bg-primary text-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          >
            <slot name="logo-icon">
              <Command :size="16" />
            </slot>
          </div>
          <span class="text-sm font-bold tracking-tight">{{ brandLabel }}</span>
        </div>

        <div>
          <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
          <p v-if="subtitle" class="text-muted mt-1 text-xs leading-relaxed">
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
