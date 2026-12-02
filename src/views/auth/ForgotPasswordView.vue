<script setup lang="ts">
import { ref } from 'vue';
import { ArrowLeft, Sparkles } from '@lucide/vue';
import { validateForgotPassword } from '@/utils/validation';
import { VAlert, VAuthShell, VButton, VInput } from '@/components/ui';

const email = ref('');
const sent = ref(false);
const fieldErrors = ref<Record<string, string[]>>({});

const submit = () => {
  sent.value = false;
  fieldErrors.value = {};
  const check = validateForgotPassword({ email: email.value });
  if (!check.ok) {
    fieldErrors.value = check.errors;
    return;
  }
  sent.value = true;
};
</script>

<template>
  <VAuthShell
    title="Forgot Password?"
    subtitle="Enter your email and we'll send you instructions to reset your password."
  >
    <template #logo-icon>
      <Sparkles :size="16" />
    </template>

    <VAlert v-if="sent" variant="success" description="Reset link sent! Check your inbox." />

    <form class="space-y-4" novalidate @submit.prevent="submit">
      <VInput v-model="email" label="Work Email" type="email" floating required :error="fieldErrors.email" />
      <VButton type="submit" variant="primary" size="lg" block>Send Reset Link</VButton>
    </form>

    <template #footer>
      <router-link
        to="/auth/login"
        class="inline-flex items-center justify-center gap-1.5 font-medium"
        style="color: var(--primary)"
      >
        <ArrowLeft :size="14" /> Back to login
      </router-link>
    </template>
  </VAuthShell>
</template>
