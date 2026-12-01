<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { MoreHorizontal } from '@lucide/vue';
import { attachFloating } from '@/utils/floating';

interface VDropdownItem {
  label: string;
  description?: string;
  danger?: boolean;
  divider?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

const props = withDefaults(
  defineProps<{
    items: VDropdownItem[];
    align?: 'left' | 'right';
    label?: string;
  }>(),
  { align: 'right', label: '' }
);

const open = ref(false);
const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
let stopFloating: (() => void) | null = null;

watch(open, async (isOpen) => {
  stopFloating?.();
  stopFloating = null;
  if (!isOpen) return;
  await nextTick();
  if (triggerRef.value && menuRef.value) {
    stopFloating = attachFloating(triggerRef.value, menuRef.value, {
      placement: props.align === 'right' ? 'bottom-end' : 'bottom-start',
      offsetPx: 6
    });
  }
});

const handleClickOutside = (e: MouseEvent) => {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    open.value = false;
  }
};

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') open.value = false;
};

onMounted(() => {
  window.addEventListener('mousedown', handleClickOutside);
  window.addEventListener('keydown', handleKeyDown);
});

onBeforeUnmount(() => {
  stopFloating?.();
  window.removeEventListener('mousedown', handleClickOutside);
  window.removeEventListener('keydown', handleKeyDown);
});

const triggerItem = (item: VDropdownItem) => {
  if (item.disabled) return;
  open.value = false;
  item.onClick?.();
};
</script>

<template>
  <div ref="rootRef" class="relative inline-block">
    <div ref="triggerRef" @click="open = !open">
      <slot name="trigger" :open="open">
        <button
          type="button"
          class="vexa-table-row inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
          :aria-expanded="open"
          aria-haspopup="menu"
        >
          <span v-if="label">{{ label }}</span>
          <MoreHorizontal :size="14" />
        </button>
      </slot>
    </div>

    <div
      v-if="open"
      ref="menuRef"
      role="menu"
      class="vexa-dropdown-in fixed z-50 min-w-[190px] overflow-hidden rounded-lg p-1"
      style="background-color: var(--bg-card); box-shadow: var(--shadow-dropdown)"
    >
      <template v-for="(item, idx) in items" :key="`${item.label}-${idx}`">
        <div v-if="item.divider" class="my-1 border-t" style="border-color: var(--border-color)" />
        <button
          type="button"
          role="menuitem"
          :disabled="item.disabled"
          class="vexa-table-row flex w-full cursor-pointer flex-col rounded-md px-2.5 py-1.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-45"
          :style="item.danger ? { color: 'var(--danger)' } : { color: 'var(--text-primary)' }"
          @click="triggerItem(item)"
        >
          <span class="font-medium">{{ item.label }}</span>
          <span v-if="item.description" class="text-[11px]" style="color: var(--text-muted)">
            {{ item.description }}
          </span>
        </button>
      </template>
    </div>
  </div>
</template>
