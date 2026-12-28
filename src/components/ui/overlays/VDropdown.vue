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

const focusTrigger = () => {
  const el = triggerRef.value?.querySelector<HTMLElement>('button, [tabindex]:not([tabindex="-1"])');
  el?.focus();
};

const handleKeyDown = (e: KeyboardEvent) => {
  if (!open.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    open.value = false;
    focusTrigger();
    return;
  }
  if (!menuRef.value) return;
  const menuItems = Array.from(
    menuRef.value.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
  );
  if (menuItems.length === 0) return;
  const activeIdx = menuItems.indexOf(document.activeElement as HTMLButtonElement);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    menuItems[(activeIdx + 1) % menuItems.length]?.focus();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    menuItems[(activeIdx - 1 + menuItems.length) % menuItems.length]?.focus();
  } else if (e.key === 'Home') {
    e.preventDefault();
    menuItems[0]?.focus();
  } else if (e.key === 'End') {
    e.preventDefault();
    menuItems[menuItems.length - 1]?.focus();
  }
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
          class="hover:bg-subtle border-border bg-card inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors"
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
      class="vexa-dropdown-in bg-card shadow-popover fixed z-50 min-w-[190px] overflow-hidden rounded-lg p-1"
    >
      <template v-for="(item, idx) in items" :key="`${item.label}-${idx}`">
        <div v-if="item.divider" class="border-border my-1 border-t" />
        <button
          type="button"
          role="menuitem"
          :disabled="item.disabled"
          class="hover:bg-subtle flex w-full cursor-pointer flex-col rounded-md px-2.5 py-1.5 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-45"
          :class="item.danger ? 'text-danger' : 'text-foreground'"
          @click="triggerItem(item)"
        >
          <span class="font-medium">{{ item.label }}</span>
          <span v-if="item.description" class="text-muted text-[11px]">
            {{ item.description }}
          </span>
        </button>
      </template>
    </div>
  </div>
</template>
