<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useDialog } from '@/composables/useDialog';
import { trapFocus } from '@/utils/focusTrap';
import VButton from '../primitives/VButton.vue';
import { AlertTriangle, CheckCircle2, HelpCircle, Info, Loader2, ShieldAlert, X } from '@lucide/vue';

const { state, confirmActive, cancelActive } = useDialog();

const active = computed(() => state.queue[0] ?? null);
const inputValue = ref('');
const verifyInput = ref('');
const promptInputEl = ref<HTMLInputElement | null>(null);
const verifyInputEl = ref<HTMLInputElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

watch(
  active,
  async (entry) => {
    releaseTrap?.();
    releaseTrap = null;
    inputValue.value = entry?.defaultValue ?? '';
    verifyInput.value = '';
    if (!entry) return;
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
      icon: CheckCircle2,
      barClass: 'bg-success',
      badgeClass: 'bg-success-soft text-success'
    };
  }
  if (tone === 'danger') {
    return { icon: ShieldAlert, barClass: 'bg-danger', badgeClass: 'bg-danger-soft text-danger' };
  }
  if (tone === 'warning') {
    return {
      icon: AlertTriangle,
      barClass: 'bg-warning',
      badgeClass: 'bg-warning-soft text-warning'
    };
  }
  if (tone === 'info') {
    return { icon: Info, barClass: 'bg-info', badgeClass: 'bg-info-soft text-info' };
  }
  return { icon: HelpCircle, barClass: 'bg-primary', badgeClass: 'bg-primary-soft text-primary' };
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
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="active"
      class="vexa-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
      role="alertdialog"
      aria-modal="true"
      :aria-labelledby="`vexa-dialog-title-${active.id}`"
      @click.self="cancelActive"
    >
      <div
        ref="panelEl"
        tabindex="-1"
        class="vexa-modal-in bg-card border-border shadow-popover w-full max-w-md overflow-hidden rounded-xl border focus:outline-none"
      >
        <!-- Subtle top semantic accent line -->
        <div class="h-[2px] w-full" :class="iconMeta.barClass" />

        <div class="p-5">
          <div class="flex items-start gap-3.5">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              :class="iconMeta.badgeClass"
            >
              <component :is="iconMeta.icon" :size="20" :stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1 pt-0.5">
              <div class="flex items-start justify-between gap-2">
                <h3
                  :id="`vexa-dialog-title-${active.id}`"
                  class="text-foreground text-[15px] leading-snug font-semibold tracking-tight"
                >
                  {{ active.title }}
                </h3>
                <button
                  type="button"
                  :disabled="state.loading"
                  class="text-muted cursor-pointer rounded-md p-1 transition hover:opacity-75 disabled:opacity-40"
                  aria-label="Close dialog"
                  @click="cancelActive"
                >
                  <X :size="15" />
                </button>
              </div>
              <p v-if="active.description" class="text-secondary mt-1.5 text-xs leading-relaxed">
                {{ active.description }}
              </p>
            </div>
          </div>

          <!-- Prompt Input -->
          <div v-if="active.mode === 'prompt'" class="mt-4 space-y-1.5">
            <label v-if="active.inputLabel" class="text-secondary block text-xs font-medium">
              {{ active.inputLabel }}
            </label>
            <input
              ref="promptInputEl"
              v-model="inputValue"
              type="text"
              :placeholder="active.placeholder ?? 'Type your response...'"
              class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 text-xs transition outline-none"
              @keydown.enter.prevent="handleSubmit"
            />
          </div>

          <!-- Typed Confirmation Guard (Vercel / GitHub pattern) -->
          <div v-if="active.requireText" class="mt-4 space-y-1.5">
            <p class="text-secondary text-xs">
              Type
              <code
                class="bg-subtle border-border text-foreground rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
              >
                {{ active.requireText }}
              </code>
              to confirm this action:
            </p>
            <input
              ref="verifyInputEl"
              v-model="verifyInput"
              type="text"
              :placeholder="active.requireText"
              class="vexa-focus-ring bg-subtle border-border text-foreground w-full rounded-lg border px-3 py-2 font-mono text-xs transition outline-none"
              @keydown.enter.prevent="handleSubmit"
            />
          </div>

          <!-- Async Error Banner -->
          <div
            v-if="state.error"
            class="bg-danger-soft text-danger border-danger/30 mt-3.5 rounded-lg border px-3 py-2 text-xs"
          >
            {{ state.error }}
          </div>
        </div>

        <!-- Structured Action Footer -->
        <div class="bg-subtle border-border flex items-center justify-end gap-2 border-t px-5 py-3">
          <VButton
            v-if="active.mode !== 'alert'"
            variant="secondary"
            size="sm"
            :disabled="state.loading"
            @click="cancelActive"
          >
            {{ active.cancelText }}
          </VButton>
          <VButton
            :variant="active.tone === 'danger' ? 'danger' : 'primary'"
            size="sm"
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
