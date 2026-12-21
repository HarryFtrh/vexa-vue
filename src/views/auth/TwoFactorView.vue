<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateTwoFactor } from '@/utils/validation';
import { ShieldCheck } from '@lucide/vue';
import { VAlert, VAuthShell, VButton, VCopyButton, VInput, VOtpInput, VQrCode } from '@/components/ui';

const router = useRouter();
const totpSecret = 'JBSWY3DPEHPK3PXP';
const useRecovery = ref(false);
const otpCode = ref('');
const recoveryCode = ref('');
const loading = ref(false);
const errorMsg = ref('');
const fieldErrors = ref<Record<string, string[]>>({});

const verify = async () => {
  errorMsg.value = '';
  fieldErrors.value = {};
  if (!useRecovery.value) {
    const check = validateTwoFactor({ code: otpCode.value });
    if (!check.ok) {
      fieldErrors.value = check.errors;
      return;
    }
  } else if (recoveryCode.value.trim().length < 6) {
    fieldErrors.value = { recovery: ['Enter a valid recovery code.'] };
    return;
  }
  loading.value = true;
  try {
    await vexaClient.auth.verifyTwoFactor(
      useRecovery.value ? { recovery_code: recoveryCode.value } : { code: otpCode.value }
    );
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
    brand-label="Vexa"
  >
    <template #logo-icon>
      <ShieldCheck :size="17" />
    </template>

    <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

    <div
      v-if="!useRecovery"
      class="border-border/80 bg-card flex flex-col items-center gap-3 rounded-2xl border p-5 shadow-xs"
    >
      <VQrCode :value="`otpauth://totp/Vexa:harry@vexa.dev?secret=${totpSecret}&issuer=Vexa`" :size="128" />
      <div
        class="border-border/80 bg-subtle/70 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2"
      >
        <div class="min-w-0">
          <p class="text-muted text-[10px] font-semibold tracking-wider uppercase">TOTP Secret Key</p>
          <p class="font-mono-num text-foreground truncate text-xs font-semibold">JBSW Y3DP EHPK 3PXP</p>
        </div>
        <VCopyButton :value="totpSecret" label="Copy" copied-label="Copied" />
      </div>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="verify">
      <div v-if="!useRecovery" class="flex flex-col items-center gap-2">
        <span class="text-secondary text-xs font-medium"> 6-Digit Authenticator Code </span>
        <VOtpInput v-model="otpCode" :error="fieldErrors.code?.[0] ?? ''" @complete="verify" />
      </div>
      <VInput
        v-else
        v-model="recoveryCode"
        label="Emergency Recovery Code"
        floating
        required
        :error="fieldErrors.recovery"
      />
      <VButton type="submit" variant="primary" size="lg" block :loading="loading">
        {{ loading ? 'Verifying...' : 'Verify & Continue' }}
      </VButton>
    </form>

    <template #footer>
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="text-primary cursor-pointer font-semibold"
          @click="
            useRecovery = !useRecovery;
            errorMsg = '';
            fieldErrors = {};
          "
        >
          {{ useRecovery ? 'Use 6-digit authenticator code' : 'Use a recovery code instead' }}
        </button>
        <router-link class="text-muted hover:text-foreground transition-colors" to="/auth/login">
          Cancel
        </router-link>
      </div>
    </template>
  </VAuthShell>
</template>
