<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateResetPassword } from '@/utils/validation';
import { toast } from '@/composables/useToast';
import { KeyRound } from '@lucide/vue';
import { VAlert, VAuthShell, VButton, VInput } from '@/components/ui';

const route = useRoute();
const router = useRouter();

const email = ref((route.query.email as string) || 'harry@vexa.dev');
const token = ref((route.query.token as string) || 'rst_vexa_demo_token');
const password = ref('');
const passwordConfirmation = ref('');
const loading = ref(false);
const errorMsg = ref('');
const fieldErrors = ref<Record<string, string[]>>({});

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
    toast.success('Password updated', { description: 'You can now sign in with your new password.' });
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
  <VAuthShell
    title="Set new password"
    subtitle="Minimum 8 characters with uppercase, number, and symbol"
    brand-label="Vexa"
  >
    <template #logo-icon>
      <KeyRound :size="16" />
    </template>

    <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

    <form class="space-y-4" novalidate @submit.prevent="submitReset">
      <VInput v-model="email" label="Account Email" type="email" floating required />
      <VInput v-model="token" label="Reset Token" floating required />
      <VInput
        v-model="password"
        label="New Password (min. 8 chars)"
        type="password"
        floating
        required
        :error="fieldErrors.password"
      />
      <VInput
        v-model="passwordConfirmation"
        label="Confirm New Password"
        type="password"
        floating
        required
        :error="fieldErrors.password_confirmation"
      />
      <VButton type="submit" variant="primary" size="lg" block :loading="loading">
        {{ loading ? 'Updating password...' : 'Reset Password' }}
      </VButton>
    </form>

    <template #footer>
      <router-link to="/auth/login" class="font-semibold" style="color: var(--primary)">
        Back to sign in
      </router-link>
    </template>
  </VAuthShell>
</template>
