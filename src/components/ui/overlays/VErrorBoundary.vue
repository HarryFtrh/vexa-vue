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
    class="border-danger/30 bg-danger-soft flex flex-col items-start gap-2 rounded-[var(--radius-md)] border p-4"
  >
    <div class="text-danger flex items-center gap-2 text-sm font-semibold">
      <AlertTriangle class="h-4 w-4" />
      <span>{{ fallbackTitle }}</span>
    </div>
    <p class="text-muted font-mono text-xs">
      {{ capturedError.message }}
    </p>
    <button
      type="button"
      class="border-border bg-card text-foreground hover:border-primary inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium"
      @click="reset"
    >
      <RotateCcw class="h-3.5 w-3.5" />
      Reload Section
    </button>
  </div>
  <slot v-else />
</template>
