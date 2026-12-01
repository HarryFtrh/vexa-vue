<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useDialog } from '@/composables/useDialog';
import VButton from '../primitives/VButton.vue';
import { AlertTriangle, CheckCircle2, HelpCircle, Info, Loader2, ShieldAlert, X } from '@lucide/vue';

const { state, confirmActive, cancelActive } = useDialog();

const active = computed(() => state.queue[0] ?? null);
const inputValue = ref('');
const verifyInput = ref('');
const promptInputEl = ref<HTMLInputElement | null>(null);
const verifyInputEl = ref<HTMLInputElement | null>(null);

watch(
  active,
  async (entry) => {
    inputValue.value = entry?.defaultValue ?? '';
    verifyInput.value = '';
    if (!entry) return;
    await nextTick();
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
    return { icon: CheckCircle2, bg: 'var(--success-soft)', color: 'var(--success)' };
  }
  if (tone === 'danger') {
    return { icon: ShieldAlert, bg: 'var(--danger-soft)', color: 'var(--danger)' };
  }
  if (tone === 'warning') {
    return { icon: AlertTriangle, bg: 'var(--warning-soft)', color: 'var(--warning)' };
  }
  if (tone === 'info') {
    return { icon: Info, bg: 'var(--info-soft)', color: 'var(--info)' };
  }
  return { icon: HelpCircle, bg: 'var(--primary-soft)', color: 'var(--primary)' };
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
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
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
        class="vexa-modal-in w-full max-w-md overflow-hidden rounded-xl border"
        style="
          background-color: var(--bg-card);
          border-color: var(--border-color);
          box-shadow: var(--shadow-dropdown);
        "
      >
        <!-- Subtle top semantic accent line -->
        <div class="h-[2px] w-full" :style="{ backgroundColor: iconMeta.color }" />

        <div class="p-5">
          <div class="flex items-start gap-3.5">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              :style="{ backgroundColor: iconMeta.bg, color: iconMeta.color }"
            >
              <component :is="iconMeta.icon" :size="20" :stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1 pt-0.5">
              <div class="flex items-start justify-between gap-2">
                <h3
                  :id="`vexa-dialog-title-${active.id}`"
                  class="text-[15px] leading-snug font-semibold tracking-tight"
                  style="color: var(--text-primary)"
                >
                  {{ active.title }}
                </h3>
                <button
                  type="button"
                  :disabled="state.loading"
                  class="cursor-pointer rounded-md p-1 transition hover:opacity-75 disabled:opacity-40"
                  style="color: var(--text-muted)"
                  aria-label="Close dialog"
                  @click="cancelActive"
                >
                  <X :size="15" />
                </button>
              </div>
              <p
                v-if="active.description"
                class="mt-1.5 text-xs leading-relaxed"
                style="color: var(--text-secondary)"
              >
                {{ active.description }}
              </p>
            </div>
          </div>

          <!-- Prompt Input -->
          <div v-if="active.mode === 'prompt'" class="mt-4 space-y-1.5">
            <label
              v-if="active.inputLabel"
              class="block text-xs font-medium"
              style="color: var(--text-secondary)"
            >
              {{ active.inputLabel }}
            </label>
            <input
              ref="promptInputEl"
              v-model="inputValue"
              type="text"
              :placeholder="active.placeholder ?? 'Type your response...'"
              class="vexa-focus-ring w-full rounded-lg border px-3 py-2 text-xs transition outline-none"
              style="
                background-color: var(--bg-subtle);
                border-color: var(--border-color);
                color: var(--text-primary);
              "
              @keydown.enter.prevent="handleSubmit"
            />
          </div>

          <!-- Typed Confirmation Guard (Vercel / GitHub pattern) -->
          <div v-if="active.requireText" class="mt-4 space-y-1.5">
            <p class="text-xs" style="color: var(--text-secondary)">
              Type
              <code
                class="rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                style="
                  background-color: var(--bg-subtle);
                  border-color: var(--border-color);
                  color: var(--text-primary);
                "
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
              class="vexa-focus-ring w-full rounded-lg border px-3 py-2 font-mono text-xs transition outline-none"
              style="
                background-color: var(--bg-subtle);
                border-color: var(--border-color);
                color: var(--text-primary);
              "
              @keydown.enter.prevent="handleSubmit"
            />
          </div>

          <!-- Async Error Banner -->
          <div
            v-if="state.error"
            class="mt-3.5 rounded-lg border px-3 py-2 text-xs"
            style="
              background-color: var(--danger-soft);
              border-color: color-mix(in srgb, var(--danger) 30%, transparent);
              color: var(--danger);
            "
          >
            {{ state.error }}
          </div>
        </div>

        <!-- Structured Action Footer -->
        <div
          class="flex items-center justify-end gap-2 border-t px-5 py-3"
          style="background-color: var(--bg-subtle); border-color: var(--border-color)"
        >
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
