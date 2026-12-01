<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';
import { attachFloating } from '@/utils/floating';

const props = withDefaults(
  defineProps<{
    text: string;
    side?: 'top' | 'bottom' | 'left' | 'right';
    disabled?: boolean;
  }>(),
  { side: 'top', disabled: false }
);

const visible = ref(false);
const anchorEl = ref<HTMLElement | null>(null);
const tipEl = ref<HTMLElement | null>(null);
let stopFloating: (() => void) | null = null;

watch(visible, async (isVisible) => {
  stopFloating?.();
  stopFloating = null;
  if (!isVisible || props.disabled || !props.text) return;
  await nextTick();
  if (anchorEl.value && tipEl.value) {
    stopFloating = attachFloating(anchorEl.value, tipEl.value, {
      placement: props.side,
      offsetPx: 7
    });
  }
});

onUnmounted(() => {
  stopFloating?.();
});
</script>

<template>
  <span
    ref="anchorEl"
    class="relative inline-flex"
    @mouseenter="visible = true"
    @mouseleave="visible = false"
    @focusin="visible = true"
    @focusout="visible = false"
  >
    <slot />
    <span
      v-if="visible && !disabled && text"
      ref="tipEl"
      role="tooltip"
      class="vexa-dropdown-in pointer-events-none fixed z-50 rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shadow-lg"
      style="background-color: var(--text-primary); color: var(--bg-card)"
    >
      {{ text }}
    </span>
  </span>
</template>
