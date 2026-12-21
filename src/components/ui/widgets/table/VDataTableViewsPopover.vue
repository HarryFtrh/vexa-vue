<script setup lang="ts">
import { ref } from 'vue';
import VPopover from '../../overlays/VPopover.vue';
import { Bookmark, Plus, RotateCcw, Trash2 } from '@lucide/vue';
import type { SavedTableView } from './tableTypes';

defineProps<{
  views: SavedTableView[];
  activeViewId: string;
}>();

const emit = defineEmits<{
  (e: 'save', name: string): void;
  (e: 'apply', view: SavedTableView): void;
  (e: 'delete', id: string): void;
  (e: 'reset'): void;
}>();

const newViewName = ref('');

const onSubmit = () => {
  const name = newViewName.value.trim();
  if (!name) return;
  emit('save', name);
  newViewName.value = '';
};
</script>

<template>
  <VPopover title="Saved Views" width="16.5rem" align="right">
    <template #trigger>
      <button
        type="button"
        class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
      >
        <Bookmark class="text-primary" :size="13" />
        <span>Views</span>
        <span
          v-if="views.length > 0"
          class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]"
        >
          {{ views.length }}
        </span>
      </button>
    </template>
    <template #default="{ close }">
      <div class="space-y-2.5">
        <form class="flex items-center gap-1.5" @submit.prevent="onSubmit">
          <input
            v-model="newViewName"
            type="text"
            placeholder="Save current view..."
            class="vexa-input h-7 min-w-0 flex-1 rounded-md px-2 text-xs"
          />
          <button
            type="submit"
            :disabled="!newViewName.trim()"
            aria-label="Save view"
            class="vexa-btn-primary inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus :size="13" />
          </button>
        </form>

        <div v-if="views.length > 0" class="max-h-44 space-y-1 overflow-y-auto">
          <div
            v-for="view in views"
            :key="view.id"
            class="flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs transition"
            :class="activeViewId === view.id ? 'bg-primary-soft text-primary' : 'vexa-table-row'"
          >
            <button
              type="button"
              class="min-w-0 flex-1 cursor-pointer truncate text-left font-medium"
              @click="
                emit('apply', view);
                close();
              "
            >
              {{ view.name }}
            </button>
            <button
              type="button"
              aria-label="Delete view"
              class="text-muted hover:text-danger shrink-0 cursor-pointer p-0.5"
              @click.stop="emit('delete', view.id)"
            >
              <Trash2 :size="11" />
            </button>
          </div>
        </div>
        <p v-else class="text-muted py-1 text-[11px]">
          Save your current search, sort, density, and visible columns.
        </p>

        <div class="border-border border-t pt-2">
          <button
            type="button"
            class="text-muted hover:text-foreground inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium"
            @click="
              emit('reset');
              close();
            "
          >
            <RotateCcw :size="11" /> Reset table state
          </button>
        </div>
      </div>
    </template>
  </VPopover>
</template>
