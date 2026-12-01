<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { attachFloating } from '@/utils/floating';

const props = withDefaults(
  defineProps<{
    align?: 'left' | 'right';
    width?: string;
    title?: string;
  }>(),
  { align: 'right', width: '16rem', title: '' }
);

const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);
const triggerEl = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
let stopFloating: (() => void) | null = null;

const close = () => {
  open.value = false;
};

watch(open, async (isOpen) => {
  stopFloating?.();
  stopFloating = null;
  if (!isOpen) return;
  await nextTick();
  if (triggerEl.value && panelEl.value) {
    stopFloating = attachFloating(triggerEl.value, panelEl.value, {
      placement: props.align === 'left' ? 'bottom-start' : 'bottom-end',
      offsetPx: 8
    });
  }
});

const handleOutside = (e: MouseEvent) => {
  if (open.value && rootEl.value && !rootEl.value.contains(e.target as Node)) {
    open.value = false;
  }
};

const handleKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) open.value = false;
};

onMounted(() => {
  document.addEventListener('mousedown', handleOutside);
  document.addEventListener('keydown', handleKey);
});

onUnmounted(() => {
  stopFloating?.();
  document.removeEventListener('mousedown', handleOutside);
  document.removeEventListener('keydown', handleKey);
});
</script>

<template>
  <div ref="rootEl" class="relative inline-flex">
    <div ref="triggerEl" class="inline-flex" @click="open = !open">
      <slot name="trigger" :open="open" />
    </div>

    <div
      v-if="open"
      ref="panelEl"
      class="vexa-dropdown-in fixed z-50 overflow-hidden rounded-xl border"
      :style="{
        width,
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
        boxShadow: 'var(--shadow-dropdown)'
      }"
    >
      <div
        v-if="title"
        class="border-b px-3.5 py-2 text-[11px] font-semibold tracking-wider uppercase"
        style="border-color: var(--border-color); color: var(--text-muted)"
      >
        {{ title }}
      </div>
      <div class="p-3">
        <slot :close="close" />
      </div>
    </div>
  </div>
</template>
