<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Lock, LogOut } from '@lucide/vue';
import { VButton, VInput } from '@/components/ui';
import { trapFocus } from '@/utils/focusTrap';

const router = useRouter();
const locked = ref(false);
const password = ref('');
const error = ref('');
const panelEl = ref<HTMLElement | null>(null);
let releaseTrap: (() => void) | null = null;

const openLock = () => {
  password.value = '';
  error.value = '';
  locked.value = true;
};

const unlock = () => {
  if (!password.value.trim()) {
    error.value = 'Please enter your password to unlock.';
    return;
  }
  error.value = '';
  password.value = '';
  locked.value = false;
};

const signOut = () => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('vexa-auth-token');
  }
  locked.value = false;
  password.value = '';
  error.value = '';
  router.push('/auth/login');
};

watch(locked, async (isLocked) => {
  releaseTrap?.();
  releaseTrap = null;
  if (!isLocked) return;
  await nextTick();
  if (panelEl.value) {
    releaseTrap = trapFocus(panelEl.value);
  }
});

onMounted(() => {
  window.addEventListener('vexa:session-lock', openLock);
});

onUnmounted(() => {
  releaseTrap?.();
  window.removeEventListener('vexa:session-lock', openLock);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="vexa-overlay">
      <div
        v-if="locked"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vexa-session-lock-title"
        aria-describedby="vexa-session-lock-desc"
        class="vexa-backdrop-in fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      >
        <div
          ref="panelEl"
          tabindex="-1"
          class="vexa-modal-in bg-card text-foreground border-border shadow-popover w-full max-w-sm rounded-xl border p-6 focus:outline-none"
        >
          <div class="flex flex-col items-center text-center">
            <div
              class="bg-primary text-primary-foreground relative mb-3 flex h-12 w-12 items-center justify-center rounded-full font-mono text-sm font-bold"
            >
              HA
              <span
                class="bg-card border-border text-primary absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border"
              >
                <Lock :size="11" />
              </span>
            </div>
            <h2 id="vexa-session-lock-title" class="text-sm font-semibold tracking-tight">Session Locked</h2>
            <p id="vexa-session-lock-desc" class="text-muted mt-0.5 text-xs">Harry &middot; harry@vexa.dev</p>
          </div>

          <form class="mt-5 space-y-4" novalidate @submit.prevent="unlock">
            <VInput
              id="session-lock-password"
              v-model="password"
              label="Password"
              type="password"
              required
              :validate-on-blur="false"
              :error="error"
            />

            <VButton type="submit" variant="primary" size="md" block>
              <Lock :size="14" /> Unlock Session
            </VButton>
          </form>

          <div class="border-border mt-4 border-t pt-3 text-center">
            <button
              type="button"
              class="text-secondary hover:text-danger inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition"
              @click="signOut"
            >
              <LogOut :size="13" /> Sign out &amp; switch account
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
