<script setup lang="ts">
import { Command } from '@lucide/vue';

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
    illustration: '/illustrations/auth-showcase.jpg',
    headline: 'Calm control for complex operations.',
    caption: 'Multi-tenant RBAC, live analytics, and unified billing in a single workspace.',
    maxWidth: 'sm'
  }
);
</script>

<template>
  <div
    class="grid min-h-screen grid-cols-1 lg:grid-cols-12"
    style="background-color: var(--bg-body); color: var(--text-primary)"
  >
    <!-- Editorial Showcase Left Panel -->
    <div
      class="hidden flex-col justify-between border-r p-10 lg:col-span-7 lg:flex xl:p-14"
      style="background-color: var(--bg-body); border-color: var(--border-color)"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg"
            style="background-color: var(--primary); color: var(--primary-foreground)"
          >
            <slot name="logo-icon">
              <Command :size="16" />
            </slot>
          </div>
          <span class="text-sm font-bold tracking-tight">{{ brandLabel }}</span>
          <span
            class="rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
            style="
              border-color: var(--border-color);
              color: var(--text-muted);
              background-color: var(--bg-card);
            "
          >
            v2.2
          </span>
        </div>
        <span class="font-mono text-[11px]" style="color: var(--text-muted)">Enterprise Console</span>
      </div>

      <div class="mx-auto my-auto w-full max-w-lg space-y-6 py-8">
        <div
          class="overflow-hidden rounded-2xl border"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <img :src="illustration" :alt="title" class="aspect-[4/3] w-full object-cover" />
        </div>
        <div class="space-y-2">
          <h2 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">{{ headline }}</h2>
          <p class="text-sm leading-relaxed" style="color: var(--text-secondary)">{{ caption }}</p>
        </div>
      </div>

      <div class="flex items-center justify-between text-[11px]" style="color: var(--text-muted)">
        <span>&copy; 2026 Vexa Systems</span>
        <span class="font-mono">SOC 2 Type II &middot; SSO Ready</span>
      </div>
    </div>

    <!-- Right Auth Form Panel -->
    <div
      class="flex items-center justify-center p-6 sm:p-12 lg:col-span-5"
      style="background-color: var(--bg-card)"
    >
      <div class="vexa-page-enter w-full space-y-6" :class="maxWidth === 'md' ? 'max-w-md' : 'max-w-sm'">
        <div class="flex items-center gap-2 lg:hidden">
          <div
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style="background: var(--primary); color: var(--primary-foreground)"
          >
            <slot name="logo-icon">
              <Command :size="16" />
            </slot>
          </div>
          <span class="text-sm font-bold tracking-tight">{{ brandLabel }}</span>
        </div>

        <div>
          <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
          <p v-if="subtitle" class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted)">
            {{ subtitle }}
          </p>
        </div>

        <slot />

        <div v-if="$slots.footer" class="pt-1 text-center text-xs" style="color: var(--text-secondary)">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>
