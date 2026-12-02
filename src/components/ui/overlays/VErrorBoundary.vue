<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';
import { AlertTriangle, RotateCcw } from '@lucide/vue';

withDefaults(
  defineProps<{
    fallbackTitle?: string;
  }>(),
  {
    fallbackTitle: 'This section encountered an error'
  }
);

const capturedError = ref<Error | null>(null);

onErrorCaptured((err) => {
  capturedError.value = err instanceof Error ? err : new Error(String(err));
  return false;
});

function reset() {
  capturedError.value = null;
}
</script>

<template>
  <div
    v-if="capturedError"
    class="flex flex-col items-start gap-2 rounded-[var(--radius-md)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-4"
  >
    <div class="flex items-center gap-2 text-sm font-semibold text-[var(--danger)]">
      <AlertTriangle class="h-4 w-4" />
      <span>{{ fallbackTitle }}</span>
    </div>
    <p class="font-mono text-xs text-[var(--text-muted)]">
      {{ capturedError.message }}
    </p>
    <button
      type="button"
      class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--primary)]"
      @click="reset"
    >
      <RotateCcw class="h-3.5 w-3.5" />
      Reload Section
    </button>
  </div>
  <slot v-else />
</template>
