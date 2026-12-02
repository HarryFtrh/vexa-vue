<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import VModal from './VModal.vue';
import { Keyboard } from '@lucide/vue';

const open = defineModel<boolean>('open', { default: false });

const groups = [
  {
    title: 'Global Navigation',
    items: [
      { keys: ['⌘', 'K'], label: 'Open Command Palette' },
      { keys: ['B'], label: 'Toggle Sidebar Collapse' },
      { keys: ['T'], label: 'Cycle Theme (Light / Dark / Semi-Dark)' },
      { keys: ['?'], label: 'Toggle Keyboard Shortcuts' },
      { keys: ['Esc'], label: 'Close active modal, drawer, or popover' }
    ]
  },
  {
    title: 'Workspace & Dialogs',
    items: [
      { keys: ['↑', '↓'], label: 'Navigate Command Palette items' },
      { keys: ['Enter'], label: 'Confirm prompt or open selected item' },
      { keys: ['⌘', 'P'], label: 'Print / Save Invoice as PDF' }
    ]
  }
];

const handleKeydown = (e: KeyboardEvent) => {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) return;
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    open.value = !open.value;
  }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <VModal v-model:open="open" title="Keyboard Shortcuts" size="md">
    <div class="space-y-5">
      <div v-for="group in groups" :key="group.title" class="space-y-2">
        <div class="text-muted flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase">
          <Keyboard :size="12" /> {{ group.title }}
        </div>
        <div class="border-border bg-subtle divide-y rounded-lg border">
          <div
            v-for="item in group.items"
            :key="item.label"
            class="border-border flex items-center justify-between gap-3 px-3 py-2 text-xs"
          >
            <span class="text-secondary">{{ item.label }}</span>
            <div class="flex items-center gap-1">
              <kbd v-for="k in item.keys" :key="k" class="vexa-kbd">{{ k }}</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  </VModal>
</template>
