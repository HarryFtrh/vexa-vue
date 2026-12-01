<script setup lang="ts">
import { ref } from 'vue';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from '@lucide/vue';

withDefaults(
  defineProps<{
    variant?: 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    description?: string;
    dismissible?: boolean;
  }>(),
  { variant: 'info', title: '', description: '', dismissible: false }
);

const dismissed = ref(false);
</script>

<template>
  <div
    v-if="!dismissed"
    role="alert"
    class="flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs"
    :style="{
      backgroundColor: `var(--${variant}-soft)`,
      borderColor: `color-mix(in srgb, var(--${variant}) 28%, transparent)`,
      color: `var(--${variant})`
    }"
  >
    <span class="mt-0.5 shrink-0">
      <CheckCircle2 v-if="variant === 'success'" :size="15" />
      <AlertTriangle v-else-if="variant === 'warning'" :size="15" />
      <XCircle v-else-if="variant === 'danger'" :size="15" />
      <Info v-else :size="15" />
    </span>
    <div class="min-w-0 flex-1">
      <p v-if="title" class="font-semibold">{{ title }}</p>
      <p v-if="description" class="opacity-90" :class="title ? 'mt-0.5' : ''">{{ description }}</p>
      <slot />
    </div>
    <button
      v-if="dismissible"
      type="button"
      aria-label="Dismiss alert"
      class="cursor-pointer rounded p-0.5 opacity-75 transition hover:opacity-100"
      @click="dismissed = true"
    >
      <X :size="13" />
    </button>
  </div>
</template>
