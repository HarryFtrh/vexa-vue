<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { toast } from '@/composables/useToast';
import { ShieldCheck } from '@lucide/vue';
import { VAlert, VAuthShell, VButton, VInput } from '@/components/ui';

const router = useRouter();
const useRecovery = ref(false);
const otpCode = ref('');
const recoveryCode = ref('');
const loading = ref(false);
const errorMsg = ref('');

const verify = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await vexaClient.auth.verifyTwoFactor(
      useRecovery.value ? { recovery_code: recoveryCode.value } : { code: otpCode.value }
    );
    toast.success('2FA verified', { description: 'TOTP challenge passed (`syathir-auth::totp`).' });
    router.push('/dashboards/analytics');
  } catch (err) {
    errorMsg.value = err instanceof VexaValidationError ? err.message : 'Verification failed.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <VAuthShell
    title="Two-Factor Authentication"
    :subtitle="
      useRecovery
        ? 'Enter one of your emergency 10-character recovery codes to regain access.'
        : 'Open your authenticator app and enter the 6-digit RFC 6238 TOTP code.'
    "
    brand-label="syathir-auth"
  >
    <template #logo-icon>
      <ShieldCheck :size="19" />
    </template>

    <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

    <form class="space-y-4" @submit.prevent="verify">
      <VInput
        v-if="!useRecovery"
        v-model="otpCode"
        label="6-Digit Authenticator Code"
        placeholder="123456"
        required
      />
      <VInput
        v-else
        v-model="recoveryCode"
        label="Emergency Recovery Code"
        placeholder="ABCD-EFGH-12"
        required
      />
      <VButton type="submit" variant="primary" size="lg" block :loading="loading">
        {{ loading ? 'Verifying...' : 'Verify & Continue' }}
      </VButton>
    </form>

    <template #footer>
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="cursor-pointer font-semibold"
          style="color: var(--primary)"
          @click="
            useRecovery = !useRecovery;
            errorMsg = '';
          "
        >
          {{ useRecovery ? 'Use 6-digit authenticator code' : 'Use a recovery code instead' }}
        </button>
        <router-link to="/auth/login" style="color: var(--text-muted)">Cancel</router-link>
      </div>
    </template>
  </VAuthShell>
</template>
