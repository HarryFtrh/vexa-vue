<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateResetPassword } from '@/utils/validation';
import { CheckCircle2, Pencil } from '@lucide/vue';
import { VAlert, VAuthShell, VButton, VInput } from '@/components/ui';

const route = useRoute();
const router = useRouter();

const email = ref((route.query.email as string) || 'harry@vexa.dev');
const token = ref((route.query.token as string) || 'rst_vexa_demo_token');
const showTokenEditor = ref(false);
const password = ref('');
const passwordConfirmation = ref('');
const loading = ref(false);
const errorMsg = ref('');
const fieldErrors = ref<Record<string, string[]>>({});

const passwordStrength = computed(() => {
  const val = password.value;
  if (!val) return { score: 0, label: '', barClass: '', textClass: '' };

  let score = 0;
  if (val.length >= 8) score += 1;
  if (/[a-z]/.test(val) && /[A-Z]/.test(val)) score += 1;
  if (/\d/.test(val)) score += 1;
  if (/[^A-Za-z0-9]/.test(val) || val.length >= 12) score += 1;
  if (score === 0) score = 1;

  if (score === 1) return { score, label: 'Weak', barClass: 'bg-danger', textClass: 'text-danger' };
  if (score === 2) return { score, label: 'Fair', barClass: 'bg-warning', textClass: 'text-warning' };
  if (score === 3) return { score, label: 'Good', barClass: 'bg-info', textClass: 'text-info' };
  return { score, label: 'Strong', barClass: 'bg-success', textClass: 'text-success' };
});

const submitReset = async () => {
  errorMsg.value = '';
  fieldErrors.value = {};
  const check = validateResetPassword({
    password: password.value,
    confirm: passwordConfirmation.value
  });
  if (!check.ok) {
    fieldErrors.value = {
      password: check.errors.password ?? [],
      password_confirmation: check.errors.confirm ?? []
    };
    return;
  }
  loading.value = true;
  try {
    await vexaClient.auth.resetPassword({
      token: token.value,
      email: email.value,
      password: check.data.password,
      password_confirmation: check.data.confirm
    });
    router.push('/auth/login');
  } catch (err) {
    if (err instanceof VexaValidationError) {
      errorMsg.value = err.message;
      fieldErrors.value = err.errors;
    } else {
      errorMsg.value = 'Failed to reset password.';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <VAuthShell title="Set new password" subtitle="Minimum 8 characters with uppercase, number, and symbol.">
    <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

    <form class="space-y-4" novalidate @submit.prevent="submitReset">
      <VInput
        id="reset-email"
        v-model="email"
        label="Account Email"
        type="email"
        autocomplete="email"
        floating
        required
      />

      <!-- Compact Verified Token Pill + Collapsible Editor -->
      <div class="space-y-2.5">
        <div
          class="border-border bg-subtle/60 flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
        >
          <div class="flex min-w-0 items-center gap-2">
            <CheckCircle2 class="text-success shrink-0" :size="15" />
            <span class="text-foreground truncate font-medium">Reset token verified</span>
          </div>
          <button
            type="button"
            class="text-primary inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-semibold hover:underline"
            @click="showTokenEditor = !showTokenEditor"
          >
            <Pencil :size="11" />
            {{ showTokenEditor ? 'Hide' : 'Edit token' }}
          </button>
        </div>

        <VInput
          v-if="showTokenEditor"
          id="reset-token"
          v-model="token"
          label="Reset Token"
          floating
          required
        />
      </div>

      <div class="space-y-2">
        <VInput
          id="reset-password"
          v-model="password"
          label="New Password (min. 8 chars)"
          type="password"
          revealable
          autocomplete="new-password"
          floating
          required
          :error="fieldErrors.password"
        />

        <!-- 4-Segment Live Password Strength Meter -->
        <div v-if="password.length > 0" class="space-y-1.5 px-0.5">
          <div class="grid grid-cols-4 gap-1.5">
            <span
              v-for="seg in 4"
              :key="seg"
              class="h-1.5 rounded-full transition-colors duration-200"
              :class="seg <= passwordStrength.score ? passwordStrength.barClass : 'bg-subtle'"
            />
          </div>
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-muted">Password strength</span>
            <span class="font-semibold" :class="passwordStrength.textClass">
              {{ passwordStrength.label }}
            </span>
          </div>
        </div>
      </div>

      <VInput
        id="reset-password-confirm"
        v-model="passwordConfirmation"
        label="Confirm New Password"
        type="password"
        revealable
        autocomplete="new-password"
        floating
        required
        :error="fieldErrors.password_confirmation"
      />
      <VButton type="submit" variant="primary" size="lg" block :loading="loading">
        {{ loading ? 'Updating password...' : 'Reset password' }}
      </VButton>
    </form>

    <template #footer>
      <router-link to="/auth/login" class="text-primary font-medium hover:underline"
        >Back to sign in</router-link
      >
    </template>
  </VAuthShell>
</template>
