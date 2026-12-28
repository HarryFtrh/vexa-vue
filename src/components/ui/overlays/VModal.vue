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

const instanceId = `vmodal-${Math.random().toString(36).slice(2, 9)}`;
const titleId = `${instanceId}-title`;
const descId = `${instanceId}-desc`;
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
    <Transition name="vexa-overlay">
      <div
        v-if="open"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="description ? descId : undefined"
        class="vexa-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:p-4"
        @click.self="close"
      >
        <div
          ref="panelEl"
          tabindex="-1"
          class="vexa-modal-in bg-card text-foreground border-border shadow-popover flex max-h-[90dvh] w-[92vw] flex-col overflow-hidden rounded-xl border focus:outline-none"
          :style="{ maxWidth: resolvedWidth }"
        >
          <div class="border-border flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4">
            <div class="min-w-0">
              <h3 :id="titleId" class="text-sm font-semibold tracking-tight">{{ title }}</h3>
              <p v-if="description" :id="descId" class="text-muted mt-0.5 text-xs">
                {{ description }}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close dialog"
              class="text-muted hover:bg-subtle hover:text-foreground vexa-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
              @click="close"
            >
              <X :size="16" />
            </button>
          </div>
          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            <slot />
          </div>
          <div
            v-if="$slots.footer"
            class="border-border bg-subtle flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3.5"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
