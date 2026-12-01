<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    code: string;
    badge: string;
    title: string;
    description: string;
    tone?: 'primary' | 'warning' | 'danger';
    actionLabel?: string;
    actionTo?: string;
  }>(),
  {
    tone: 'primary',
    actionLabel: 'Back to Dashboard',
    actionTo: '/dashboards/analytics'
  }
);

const toneStyle = computed(() => {
  if (props.tone === 'danger') {
    return { background: 'var(--danger-soft)', color: 'var(--danger)' };
  }
  if (props.tone === 'warning') {
    return { background: 'var(--warning-soft)', color: 'var(--warning)' };
  }
  return { background: 'var(--primary-soft)', color: 'var(--primary)' };
});

const labelColor = computed(() => {
  if (props.tone === 'danger') return 'var(--danger)';
  if (props.tone === 'warning') return 'var(--warning)';
  return 'var(--primary)';
});
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center p-6"
    style="
      background-color: var(--bg-body);
      color: var(--text-primary);
      background-image: radial-gradient(
        circle,
        color-mix(in srgb, var(--border-strong) 40%, transparent) 1px,
        transparent 1px
      );
      background-size: 24px 24px;
    "
  >
    <div class="vexa-page-enter vexa-card w-full max-w-md p-8 text-center">
      <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" :style="toneStyle">
        <slot name="icon" />
      </div>
      <p class="font-mono text-xs font-semibold tracking-widest uppercase" :style="{ color: labelColor }">
        HTTP {{ code }} · {{ badge }}
      </p>
      <h1 class="mt-2 text-2xl font-bold tracking-tight">{{ title }}</h1>
      <p class="mt-2 text-xs leading-relaxed" style="color: var(--text-secondary)">
        {{ description }}
      </p>
      <slot />
      <div v-if="actionLabel || $slots.actions" class="mt-6 flex items-center justify-center gap-2.5">
        <router-link
          v-if="actionLabel"
          :to="actionTo"
          class="vexa-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft :size="14" /> {{ actionLabel }}
        </router-link>
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
