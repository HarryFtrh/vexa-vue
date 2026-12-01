<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { X } from '@lucide/vue';
import { trapFocus } from '@/utils/focusTrap';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    side?: 'right' | 'left';
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { description: '', side: 'right', size: 'md' }
);

const emit = defineEmits<{ 'update:open': [value: boolean] }>();

const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

const widthClass = computed(() => {
  if (props.size === 'sm') return 'max-w-xs';
  if (props.size === 'lg') return 'max-w-xl';
  return 'max-w-md';
});

const close = () => emit('update:open', false);

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') close();
};

watch(
  () => props.open,
  async (isOpen) => {
    releaseTrap?.();
    releaseTrap = null;
    if (isOpen) {
      window.addEventListener('keydown', onKeyDown);
      await nextTick();
      if (panelEl.value) releaseTrap = trapFocus(panelEl.value);
    } else {
      window.removeEventListener('keydown', onKeyDown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  releaseTrap?.();
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      role="dialog"
      aria-modal="true"
      class="fixed inset-0 z-50 flex"
      :class="side === 'right' ? 'justify-end' : 'justify-start'"
    >
      <div class="vexa-backdrop-in fixed inset-0 bg-black/45 backdrop-blur-[2px]" @click="close" />
      <aside
        ref="panelEl"
        class="relative z-10 flex h-full w-full flex-col shadow-2xl"
        :class="[widthClass, side === 'left' ? 'vexa-drawer-in-left border-r' : 'vexa-drawer-in border-l']"
        style="
          background-color: var(--bg-card);
          border-color: var(--border-color);
          color: var(--text-primary);
        "
      >
        <div
          class="flex items-start justify-between gap-3 border-b px-5 py-4"
          style="border-color: var(--border-color)"
        >
          <div class="min-w-0">
            <h3 class="text-sm font-semibold tracking-tight">{{ title }}</h3>
            <p v-if="description" class="mt-0.5 text-xs" style="color: var(--text-muted)">
              {{ description }}
            </p>
          </div>
          <button
            type="button"
            class="vexa-table-row flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md"
            style="color: var(--text-muted)"
            aria-label="Close drawer"
            @click="close"
          >
            <X :size="15" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-4">
          <slot />
        </div>

        <div
          v-if="$slots.footer"
          class="flex items-center justify-end gap-2 border-t px-5 py-3.5"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <slot name="footer" />
        </div>
      </aside>
    </div>
  </Teleport>
</template>
