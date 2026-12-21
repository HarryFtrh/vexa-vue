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

const instanceId = `vdrawer-${Math.random().toString(36).slice(2, 9)}`;
const titleId = `${instanceId}-title`;
const descId = `${instanceId}-desc`;
const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

const widthClass = computed(() => {
  if (props.size === 'sm') return 'w-[min(92vw,20rem)]';
  if (props.size === 'lg') return 'w-[min(92vw,36rem)]';
  return 'w-[min(92vw,28rem)]';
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
    <Transition name="vexa-overlay">
      <div
        v-if="open"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="description ? descId : undefined"
        class="fixed inset-0 z-[60] flex"
        :class="side === 'right' ? 'justify-end' : 'justify-start'"
      >
        <div class="vexa-backdrop-in fixed inset-0 bg-black/45 backdrop-blur-[2px]" @click="close" />
        <aside
          ref="panelEl"
          tabindex="-1"
          class="bg-card border-border text-foreground relative z-10 flex h-dvh flex-col shadow-2xl focus:outline-none"
          :class="[widthClass, side === 'left' ? 'vexa-drawer-in-left border-r' : 'vexa-drawer-in border-l']"
        >
          <div class="border-border flex items-start justify-between gap-3 border-b px-5 py-4">
            <div class="min-w-0">
              <h3 :id="titleId" class="text-sm font-semibold tracking-tight">{{ title }}</h3>
              <p v-if="description" :id="descId" class="text-muted mt-0.5 text-xs">
                {{ description }}
              </p>
            </div>
            <button
              type="button"
              class="text-muted hover:bg-subtle hover:text-foreground flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
              aria-label="Close drawer"
              @click="close"
            >
              <X :size="16" />
            </button>
          </div>

          <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            <slot />
          </div>

          <div
            v-if="$slots.footer"
            class="vexa-safe-bottom border-border bg-subtle flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3.5"
          >
            <slot name="footer" />
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>
