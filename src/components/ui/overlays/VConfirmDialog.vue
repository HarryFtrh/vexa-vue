<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue';
import VButton from '@/components/ui/primitives/VButton.vue';
import { trapFocus } from '@/utils/focusTrap';
import { AlertTriangle, HelpCircle, X } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
    loading?: boolean;
  }>(),
  {
    description: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'danger',
    loading: false
  }
);

const emit = defineEmits<{
  (e: 'update:open', val: boolean): void;
  (e: 'confirm'): void;
}>();

const titleId = useId();
const descId = useId();
const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

const close = () => {
  if (props.loading) return;
  emit('update:open', false);
};

watch(
  () => props.open,
  async (isOpen) => {
    releaseTrap?.();
    releaseTrap = null;
    if (!isOpen) return;
    await nextTick();
    if (panelEl.value) releaseTrap = trapFocus(panelEl.value);
  },
  { immediate: true }
);

const handleKeydown = (e: KeyboardEvent) => {
  if (props.open && e.key === 'Escape') {
    e.preventDefault();
    close();
  }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => {
  releaseTrap?.();
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      role="alertdialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :aria-describedby="description ? descId : undefined"
      class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
      @click.self="close"
    >
      <div
        ref="panelEl"
        tabindex="-1"
        class="vexa-modal-in bg-card border-border shadow-popover relative w-full max-w-[400px] overflow-hidden rounded-2xl border px-6 pt-7 pb-6 text-center focus:outline-none"
      >
        <button
          type="button"
          :disabled="loading"
          aria-label="Close dialog"
          class="text-muted hover:text-foreground absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1.5 transition disabled:opacity-40"
          @click="close"
        >
          <X :size="15" />
        </button>

        <div
          class="vexa-swal-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full ring-8"
          :class="
            variant === 'danger'
              ? 'bg-danger-soft text-danger ring-danger/25'
              : 'bg-primary-soft text-primary ring-primary/25'
          "
        >
          <AlertTriangle v-if="variant === 'danger'" :size="30" :stroke-width="2.25" />
          <HelpCircle v-else :size="30" :stroke-width="2.25" />
        </div>

        <h3 :id="titleId" class="text-foreground mt-5 text-lg leading-snug font-bold tracking-tight">
          {{ title }}
        </h3>

        <p v-if="description" :id="descId" class="text-secondary mt-2 text-sm leading-relaxed">
          {{ description }}
        </p>

        <div class="mt-6 flex items-center justify-center gap-2.5">
          <VButton variant="secondary" size="md" class="min-w-[104px]" :disabled="loading" @click="close">
            {{ cancelText }}
          </VButton>
          <VButton
            :variant="variant"
            size="md"
            class="min-w-[116px]"
            :loading="loading"
            @click="emit('confirm')"
          >
            {{ confirmText }}
          </VButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
