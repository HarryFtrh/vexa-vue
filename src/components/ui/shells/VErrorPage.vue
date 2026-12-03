<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Command } from '@lucide/vue';

const props = withDefaults(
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
    actionLabel: 'Back to Dashboard',
    actionTo: '/dashboards/analytics'
  }
);

const toneTextClass = computed(() => {
  if (props.tone === 'danger') return 'text-danger';
  if (props.tone === 'warning') return 'text-warning';
  return 'text-primary';
});
</script>

<template>
  <div class="bg-body text-foreground flex min-h-screen flex-col items-center justify-center px-6 py-12">
    <main class="vexa-page-enter w-full max-w-md">
      <router-link
        to="/dashboards/analytics"
        class="text-secondary hover:text-foreground inline-flex items-center gap-2 transition-colors"
      >
        <span class="bg-primary text-primary-foreground flex h-6 w-6 items-center justify-center rounded-md">
          <Command :size="13" />
        </span>
        <span class="text-sm font-semibold tracking-tight">Vexa</span>
      </router-link>

      <div class="mt-10">
        <p class="font-mono-num text-sm font-semibold tracking-wide" :class="toneTextClass">
          {{ code }}
        </p>
        <h1 class="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{{ title }}</h1>
        <p class="text-secondary mt-3 text-sm leading-relaxed">
          {{ description }}
        </p>

        <slot />

        <div v-if="actionLabel || $slots.actions" class="mt-7 flex flex-wrap items-center gap-3">
          <router-link
            v-if="actionLabel"
            :to="actionTo"
            class="vexa-btn-primary rounded-control inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
          >
            <ArrowLeft :size="14" />
            {{ actionLabel }}
          </router-link>
          <slot name="actions" />
        </div>
      </div>
    </main>
  </div>
</template>
