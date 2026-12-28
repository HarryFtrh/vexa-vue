<script setup lang="ts">
import { ref } from 'vue';
import { ArrowLeft, MailCheck, RefreshCw } from '@lucide/vue';
import { validateForgotPassword } from '@/utils/validation';
import { VAuthShell, VButton, VInput } from '@/components/ui';

const email = ref('');
const sent = ref(false);
const resent = ref(false);
const fieldErrors = ref<Record<string, string[]>>({});

const submit = () => {
  sent.value = false;
  resent.value = false;
  fieldErrors.value = {};
  const check = validateForgotPassword({ email: email.value });
  if (!check.ok) {
    fieldErrors.value = check.errors;
    return;
  }
  sent.value = true;
};

const resend = () => {
  resent.value = true;
};
</script>

<template>
  <VAuthShell
    title="Forgot password?"
    subtitle="Enter your email and we'll send you instructions to reset your password."
  >
    <div
      v-if="sent"
      class="border-success/30 bg-success-soft/50 space-y-3 rounded-xl border p-4"
      role="status"
    >
      <div class="flex items-start gap-3">
        <div class="bg-success/15 text-success flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
          <MailCheck :size="18" />
        </div>
        <div class="min-w-0 space-y-0.5">
          <p class="text-foreground text-sm font-semibold">Reset link sent! Check your inbox.</p>
          <p class="text-secondary text-xs leading-relaxed">
            We sent password reset instructions to
            <span class="text-foreground font-medium">{{ email }}</span>.
          </p>
        </div>
      </div>
      <div class="border-success/20 flex items-center justify-between border-t pt-2.5 text-xs">
        <span class="text-muted">
          {{ resent ? 'A fresh email has been dispatched.' : "Didn't receive the email?" }}
        </span>
        <button
          type="button"
          class="text-primary inline-flex cursor-pointer items-center gap-1 font-semibold hover:underline"
          @click="resend"
        >
          <RefreshCw :size="12" /> Resend email
        </button>
      </div>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="submit">
      <VInput
        id="forgot-email"
        v-model="email"
        label="Work Email"
        type="email"
        autocomplete="email"
        floating
        required
        :error="fieldErrors.email"
      />
      <VButton type="submit" variant="primary" size="lg" block>Send reset link</VButton>
    </form>

    <template #footer>
      <router-link
        to="/auth/login"
        class="text-primary inline-flex items-center justify-center gap-1.5 font-medium hover:underline"
      >
        <ArrowLeft :size="14" /> Back to sign in
      </router-link>
    </template>
  </VAuthShell>
</template>
