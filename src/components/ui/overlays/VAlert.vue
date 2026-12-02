<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ClassValue } from 'clsx';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from '@lucide/vue';
import { cn } from '@/utils/cn';

type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const props = withDefaults(
  defineProps<{
    variant?: AlertVariant;
    title?: string;
    description?: string;
    dismissible?: boolean;
    class?: ClassValue;
  }>(),
  { variant: 'info', title: '', description: '', dismissible: false, class: undefined }
);

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  info: 'border-info/30 bg-info-soft text-info',
  success: 'border-success/30 bg-success-soft text-success',
  warning: 'border-warning/30 bg-warning-soft text-warning',
  danger: 'border-danger/30 bg-danger-soft text-danger'
};

const alertClass = computed(() =>
  cn(
    'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs',
    VARIANT_CLASSES[props.variant],
    props.class
  )
);
const dismissed = ref(false);
</script>

<template>
  <div v-if="!dismissed" role="alert" :class="alertClass">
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
