<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useDialog } from '@/composables/useDialog';
import { trapFocus } from '@/utils/focusTrap';
import VButton from '../primitives/VButton.vue';
import { AlertTriangle, Check, HelpCircle, Info, Loader2, X } from '@lucide/vue';

const { state, confirmActive, cancelActive } = useDialog();

const active = computed(() => state.queue[0] ?? null);
const inputValue = ref('');
const verifyInput = ref('');
const promptInputEl = ref<HTMLInputElement | null>(null);
const verifyInputEl = ref<HTMLInputElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;
let autoTimer: ReturnType<typeof setTimeout> | null = null;

watch(
  active,
  async (entry) => {
    releaseTrap?.();
    releaseTrap = null;
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    inputValue.value = entry?.defaultValue ?? '';
    verifyInput.value = '';
    if (!entry) return;
    if (entry.timer && entry.timer > 0) {
      autoTimer = setTimeout(() => cancelActive(), entry.timer);
    }
    await nextTick();
    if (panelEl.value) releaseTrap = trapFocus(panelEl.value);
    if (entry.mode === 'prompt') promptInputEl.value?.focus();
    else if (entry.requireText) verifyInputEl.value?.focus();
  },
  { immediate: true }
);

const isConfirmDisabled = computed(() => {
  if (!active.value || state.loading) return true;
  if (active.value.requireText && verifyInput.value.trim() !== active.value.requireText) {
    return true;
  }
  if (active.value.mode === 'prompt' && !inputValue.value.trim()) {
    return true;
  }
  return false;
});

const iconMeta = computed(() => {
  const tone = active.value?.tone ?? 'primary';
  if (tone === 'success') {
    return {
      icon: Check,
      ringClass: 'bg-success-soft text-success ring-success/25'
    };
  }
  if (tone === 'danger') {
    return {
      icon: X,
      ringClass: 'bg-danger-soft text-danger ring-danger/25'
    };
  }
  if (tone === 'warning') {
    return {
      icon: AlertTriangle,
      ringClass: 'bg-warning-soft text-warning ring-warning/25'
    };
  }
  if (tone === 'info') {
    return {
      icon: Info,
      ringClass: 'bg-info-soft text-info ring-info/25'
    };
  }
  return {
    icon: HelpCircle,
    ringClass: 'bg-primary-soft text-primary ring-primary/25'
  };
});

const handleSubmit = () => {
  if (isConfirmDisabled.value) return;
  confirmActive(inputValue.value);
};

const handleKeydown = (e: KeyboardEvent) => {
  if (!active.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    cancelActive();
  }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => {
  releaseTrap?.();
  if (autoTimer) clearTimeout(autoTimer);
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="active"
      class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
      role="alertdialog"
      aria-modal="true"
      :aria-labelledby="`vexa-dialog-title-${active.id}`"
      @click.self="cancelActive"
    >
      <div
        ref="panelEl"
        tabindex="-1"
        class="vexa-modal-in bg-card border-border shadow-popover relative w-full max-w-[400px] overflow-hidden rounded-2xl border px-6 pt-7 pb-6 text-center focus:outline-none"
      >
        <button
          type="button"
          :disabled="state.loading"
          class="text-muted hover:text-foreground absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1.5 transition disabled:opacity-40"
          aria-label="Close dialog"
          @click="cancelActive"
        >
          <X :size="15" />
        </button>

        <!-- Centered SweetAlert-Style Icon Emblem -->
        <div
          class="vexa-swal-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full ring-8"
          :class="iconMeta.ringClass"
        >
          <component :is="iconMeta.icon" :size="30" :stroke-width="2.25" />
        </div>

        <h3
          :id="`vexa-dialog-title-${active.id}`"
          class="text-foreground mt-5 text-lg leading-snug font-bold tracking-tight"
        >
          {{ active.title }}
        </h3>

        <p v-if="active.description" class="text-secondary mt-2 text-sm leading-relaxed">
          {{ active.description }}
        </p>

        <!-- Prompt Input -->
        <div v-if="active.mode === 'prompt'" class="mt-5 space-y-1.5 text-left">
          <label v-if="active.inputLabel" class="text-secondary block text-xs font-medium">
            {{ active.inputLabel }}
          </label>
          <input
            ref="promptInputEl"
            v-model="inputValue"
            type="text"
            :placeholder="active.placeholder ?? 'Type your response...'"
            class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2.5 text-sm transition outline-none"
            @keydown.enter.prevent="handleSubmit"
          />
        </div>

        <!-- Typed Confirmation Guard -->
        <div v-if="active.requireText" class="mt-5 space-y-2 text-left">
          <p class="text-secondary text-center text-xs">
            Type
            <code
              class="bg-subtle border-border text-foreground rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
            >
              {{ active.requireText }}
            </code>
            to confirm:
          </p>
          <input
            ref="verifyInputEl"
            v-model="verifyInput"
            type="text"
            :placeholder="active.requireText"
            class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 text-center font-mono text-xs transition outline-none"
            @keydown.enter.prevent="handleSubmit"
          />
        </div>

        <!-- Async Error Banner -->
        <div
          v-if="state.error"
          class="bg-danger-soft text-danger border-danger/30 mt-4 rounded-lg border px-3 py-2 text-xs"
        >
          {{ state.error }}
        </div>

        <!-- Centered Action Buttons -->
        <div class="mt-6 flex items-center justify-center gap-2.5">
          <VButton
            v-if="active.mode !== 'alert'"
            variant="secondary"
            size="md"
            class="min-w-[104px]"
            :disabled="state.loading"
            @click="cancelActive"
          >
            {{ active.cancelText }}
          </VButton>
          <VButton
            :variant="active.tone === 'danger' ? 'danger' : 'primary'"
            size="md"
            class="min-w-[116px]"
            :disabled="isConfirmDisabled"
            @click="handleSubmit"
          >
            <Loader2 v-if="state.loading" :size="14" class="animate-spin" />
            {{ active.confirmText }}
          </VButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
