<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { vexaClient } from '@/sdk/instance';
import { validateRegister } from '@/utils/validation';
import { VAuthShell, VButton, VInput } from '@/components/ui';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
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

const registerOAuth = (provider: 'google' | 'github') => {
  if (vexaClient.mode === 'live') {
    window.location.href = `${vexaClient.baseUrl}/auth/oauth/${provider}`;
    return;
  }
  window.localStorage.setItem('vexa-auth-token', `mock-oauth-${provider}-token`);
  router.push('/dashboards/analytics');
};

const register = () => {
  fieldErrors.value = {};
  const check = validateRegister({ name: name.value, email: email.value, password: password.value });
  if (!check.ok) {
    fieldErrors.value = check.errors;
    return;
  }
  router.push('/dashboards/analytics');
};
</script>

<template>
  <VAuthShell title="Create your account" subtitle="Get started with your workspace in a few seconds.">
    <form class="space-y-4" novalidate @submit.prevent="register">
      <VInput
        id="register-name"
        v-model="name"
        label="Full Name"
        autocomplete="name"
        floating
        required
        :error="fieldErrors.name"
      />
      <VInput
        id="register-email"
        v-model="email"
        label="Work Email"
        type="email"
        autocomplete="email"
        floating
        required
        :error="fieldErrors.email"
      />

      <div class="space-y-2">
        <VInput
          id="register-password"
          v-model="password"
          label="Password (min. 8 chars)"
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

      <VButton type="submit" variant="primary" size="lg" block>Create account</VButton>
    </form>

    <div class="text-muted flex items-center gap-3 text-xs">
      <div class="bg-border h-px flex-1" />
      <span>or</span>
      <div class="bg-border h-px flex-1" />
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        class="vexa-btn-press vexa-focus-ring border-border bg-card hover:bg-subtle text-foreground flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-[13px] font-semibold transition-colors"
        @click="registerOAuth('google')"
      >
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.4v3.1A12 12 0 0 0 12 24Z"
          />
          <path fill="#FBBC05" d="M5.39 14.33a7.2 7.2 0 0 1 0-4.66V6.57H1.4a12 12 0 0 0 0 10.86l3.99-3.1Z" />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.57l3.99 3.1A7.15 7.15 0 0 1 12 4.75Z"
          />
        </svg>
        Google
      </button>
      <button
        type="button"
        class="vexa-btn-press vexa-focus-ring border-border bg-card hover:bg-subtle text-foreground flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-[13px] font-semibold transition-colors"
        @click="registerOAuth('github')"
      >
        <svg class="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
          />
        </svg>
        GitHub
      </button>
    </div>

    <template #footer>
      Already have an account?
      <router-link to="/auth/login" class="text-primary font-medium hover:underline"
        >Sign in instead</router-link
      >
    </template>
  </VAuthShell>
</template>
