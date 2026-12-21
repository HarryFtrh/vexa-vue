<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateLogin } from '@/utils/validation';
import { useAbilityStore } from '@/stores';
import { Fingerprint, ShieldCheck } from '@lucide/vue';
import { VAlert, VAuthShell, VButton, VCheckbox, VInput } from '@/components/ui';

const route = useRoute();
const router = useRouter();
const { setPermissions } = useAbilityStore();

const resolveSafeRedirect = (): string => {
  const raw = route.query.redirect;
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate === 'string' && /^\/(?!\/)/.test(candidate)) {
    return candidate;
  }
  return '/dashboards/analytics';
};

const email = ref('harry@vexa.dev');
const password = ref('secret123');
const rememberMe = ref(true);
const loading = ref(false);
const errorMsg = ref('');
const fieldErrors = ref<Record<string, string[]>>({});

const login = async () => {
  errorMsg.value = '';
  fieldErrors.value = {};
  const check = validateLogin({ email: email.value, password: password.value });
  if (!check.ok) {
    fieldErrors.value = check.errors;
    return;
  }
  loading.value = true;
  try {
    const res = await vexaClient.auth.login(check.data.email, check.data.password, rememberMe.value);
    if (res.data.token) {
      window.localStorage.setItem('vexa-auth-token', res.data.token);
    }
    if (res.data.user.permissions) {
      setPermissions(res.data.user.permissions, res.data.user.role);
    }
    router.push(resolveSafeRedirect());
  } catch (err) {
    if (err instanceof VexaValidationError) {
      errorMsg.value = err.message;
      fieldErrors.value = err.errors;
    } else {
      errorMsg.value = 'Login gagal. Periksa koneksi API.';
    }
  } finally {
    loading.value = false;
  }
};

const loginOAuth = (provider: 'google' | 'github') => {
  if (vexaClient.mode === 'live') {
    window.location.href = `${vexaClient.baseUrl}/auth/oauth/${provider}`;
    return;
  }
  window.localStorage.setItem('vexa-auth-token', `mock-oauth-${provider}-token`);
  router.push(resolveSafeRedirect());
};

const loginPasskey = () => {
  window.localStorage.setItem('vexa-auth-token', 'mock-webauthn-passkey-token');
  router.push(resolveSafeRedirect());
};
</script>

<template>
  <VAuthShell
    title="Sign in to Vexa"
    subtitle="Enter your workspace credentials to continue."
    headline="Calm control for complex operations."
    caption="Analytics, billing, and team operations in one fast, clean workspace."
  >
    <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

    <!-- Socialite OAuth2 & WebAuthn Passkey -->
    <div class="space-y-2.5">
      <div class="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          class="vexa-btn-press vexa-focus-ring border-border/90 bg-card hover:bg-subtle hover:border-border-strong text-foreground flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold shadow-xs transition"
          @click="loginOAuth('google')"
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
            <path
              fill="#FBBC05"
              d="M5.39 14.33a7.2 7.2 0 0 1 0-4.66V6.57H1.4a12 12 0 0 0 0 10.86l3.99-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.57l3.99 3.1A7.15 7.15 0 0 1 12 4.75Z"
            />
          </svg>
          Google
        </button>
        <button
          type="button"
          class="vexa-btn-press vexa-focus-ring border-border/90 bg-card hover:bg-subtle hover:border-border-strong text-foreground flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold shadow-xs transition"
          @click="loginOAuth('github')"
        >
          <svg class="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
            />
          </svg>
          GitHub
        </button>
      </div>
      <button
        type="button"
        class="vexa-btn-press vexa-focus-ring border-border/90 bg-card hover:bg-subtle hover:border-border-strong text-foreground flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold shadow-xs transition"
        @click="loginPasskey"
      >
        <Fingerprint class="text-primary" :size="15" /> Sign in with Passkey (WebAuthn)
      </button>
    </div>

    <div class="relative flex items-center py-0.5">
      <div class="border-border/80 grow border-t" />
      <span class="text-muted mx-3 shrink text-[11px] font-medium tracking-wider uppercase"> or email </span>
      <div class="border-border/80 grow border-t" />
    </div>

    <form class="space-y-4" novalidate @submit.prevent="login">
      <VInput v-model="email" label="Work Email" type="email" floating required :error="fieldErrors.email" />

      <div class="space-y-1.5">
        <VInput
          id="login-password"
          v-model="password"
          label="Password"
          type="password"
          floating
          required
          :error="fieldErrors.password"
        >
          <template #label-right>
            <router-link to="/auth/forgot-password" class="text-primary text-[11px] font-medium">
              Forgot password?
            </router-link>
          </template>
        </VInput>
      </div>

      <div class="flex items-center justify-between text-xs">
        <VCheckbox v-model="rememberMe" label="Remember session" />
        <router-link
          to="/auth/two-factor"
          class="text-secondary hover:text-foreground inline-flex items-center gap-1 font-medium transition-colors"
        >
          <ShieldCheck class="text-primary" :size="13" /> 2FA Challenge
        </router-link>
      </div>

      <VButton type="submit" variant="primary" size="lg" block :loading="loading">
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </VButton>
    </form>

    <template #footer>
      New here?
      <router-link to="/auth/register" class="text-primary font-semibold">Create an account</router-link>
    </template>
  </VAuthShell>
</template>
