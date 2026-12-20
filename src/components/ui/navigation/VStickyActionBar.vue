<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { Save } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    dirty?: boolean;
    saving?: boolean;
    saveLabel?: string;
    statusText?: string;
    enableShortcut?: boolean;
  }>(),
  {
    dirty: false,
    saving: false,
    saveLabel: 'Save Document',
    statusText: '',
    enableShortcut: true
  }
);

const emit = defineEmits<{
  save: [];
  cancel: [];
}>();

function onKeydown(e: KeyboardEvent) {
  if (!props.enableShortcut || props.saving) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    emit('save');
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div
    class="vexa-no-print vexa-safe-bottom border-border bg-card/95 rounded-panel sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 border px-4 py-3 shadow-lg backdrop-blur"
  >
    <div class="flex min-w-0 items-center gap-2 text-xs">
      <span class="h-2 w-2 shrink-0 rounded-full" :class="dirty ? 'bg-warning' : 'bg-success'" />
      <span class="text-muted">
        {{ statusText || (dirty ? 'Unsaved changes — press Ctrl+S to save' : 'All changes saved') }}
      </span>
    </div>

    <div class="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
      <slot name="left" />
      <button
        type="button"
        class="border-border bg-input text-foreground hover:bg-subtle rounded-control border px-3 py-1.5 text-xs font-medium transition-colors"
        @click="emit('cancel')"
      >
        Cancel
      </button>
      <slot name="actions">
        <button
          type="button"
          :disabled="saving"
          class="bg-primary text-primary-foreground rounded-control inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          @click="emit('save')"
        >
          <Save class="h-3.5 w-3.5" />
          <span>{{ saving ? 'Saving…' : saveLabel }}</span>
        </button>
      </slot>
    </div>
  </div>
</template>
