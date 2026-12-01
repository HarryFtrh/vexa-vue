<script setup lang="ts">
import { vAutoAnimate } from '@formkit/auto-animate/vue';
import { useToast, type ToastVariant } from '@/composables/useToast';
import { CheckCircle2, Info, AlertTriangle, XCircle, Bell, X } from '@lucide/vue';

const { toasts, toast } = useToast();

const colorOf = (v: ToastVariant) => {
  if (v === 'success') return 'var(--success)';
  if (v === 'info') return 'var(--info)';
  if (v === 'warning') return 'var(--warning)';
  if (v === 'error') return 'var(--danger)';
  return 'var(--text-primary)';
};
</script>

<template>
  <div
    v-auto-animate="{ duration: 180 }"
    class="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] flex flex-col gap-2 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[340px]"
  >
    <div
      v-for="item in toasts"
      :key="item.id"
      role="status"
      aria-live="polite"
      class="vexa-toast-in pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs"
      style="
        background-color: var(--bg-card);
        color: var(--text-primary);
        border-color: var(--border-color);
        box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.22);
      "
    >
      <span class="mt-0.5 shrink-0" :style="{ color: colorOf(item.variant) }">
        <CheckCircle2 v-if="item.variant === 'success'" :size="16" :stroke-width="2" />
        <Info v-else-if="item.variant === 'info'" :size="16" :stroke-width="2" />
        <AlertTriangle v-else-if="item.variant === 'warning'" :size="16" :stroke-width="2" />
        <XCircle v-else-if="item.variant === 'error'" :size="16" :stroke-width="2" />
        <Bell v-else :size="16" :stroke-width="2" />
      </span>

      <div class="min-w-0 flex-1">
        <p class="text-[13px] leading-snug font-medium">{{ item.title }}</p>
        <p
          v-if="item.description"
          class="mt-0.5 text-[12px] leading-relaxed"
          style="color: var(--text-secondary)"
        >
          {{ item.description }}
        </p>
        <button
          v-if="item.action"
          type="button"
          class="mt-2 inline-flex cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
          @click="
            item.action.onClick();
            toast.dismiss(item.id);
          "
        >
          {{ item.action.label }}
        </button>
      </div>

      <button
        type="button"
        aria-label="Dismiss"
        class="-mr-1 shrink-0 cursor-pointer rounded-md p-1 opacity-50 transition hover:opacity-100"
        style="color: var(--text-secondary)"
        @click="toast.dismiss(item.id)"
      >
        <X :size="14" />
      </button>
    </div>
  </div>
</template>
