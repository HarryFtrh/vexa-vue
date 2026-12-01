<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { X } from '@lucide/vue';
import { trapFocus } from '@/utils/focusTrap';

const props = defineProps<{
  open: boolean;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  maxWidth?: string;
}>();

const resolvedWidth = computed(
  () => props.maxWidth ?? (props.size === 'sm' ? '420px' : props.size === 'lg' ? '680px' : '520px')
);

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
}>();

const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

watch(
  () => props.open,
  async (isOpen) => {
    releaseTrap?.();
    releaseTrap = null;
    if (!isOpen) return;
    await nextTick();
    if (panelEl.value) releaseTrap = trapFocus(panelEl.value);
  }
);

const close = () => emit('update:open', false);

const onKeydown = (e: KeyboardEvent) => {
  if (props.open && e.key === 'Escape') close();
};

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => {
  releaseTrap?.();
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      role="dialog"
      aria-modal="true"
      class="vexa-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      @click.self="close"
    >
      <div
        ref="panelEl"
        class="vexa-modal-in w-[92vw] overflow-hidden rounded-xl focus:outline-none"
        :style="{
          maxWidth: resolvedWidth,
          backgroundColor: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-dropdown)'
        }"
      >
        <div
          class="flex items-start justify-between gap-4 border-b px-5 py-4"
          style="border-color: var(--border-color)"
        >
          <div>
            <h3 class="text-sm font-semibold tracking-tight">{{ title }}</h3>
            <p v-if="description" class="mt-0.5 text-xs" style="color: var(--text-muted)">
              {{ description }}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            class="vexa-table-row vexa-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md"
            style="color: var(--text-muted)"
            @click="close"
          >
            <X :size="15" />
          </button>
        </div>
        <div class="px-5 py-4">
          <slot />
        </div>
        <div
          v-if="$slots.footer"
          class="flex items-center justify-end gap-2 border-t px-5 py-3.5"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
