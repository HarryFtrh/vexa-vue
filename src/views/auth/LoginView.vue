<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateLogin } from '@/utils/validation';
import { useAbility } from '@/composables/useAbility';
import { toast } from '@/composables/useToast';
import { Command, Fingerprint } from '@lucide/vue';
import { VAlert, VButton, VCheckbox, VInput } from '@/components/ui';

const router = useRouter();
const baseUrl = import.meta.env.BASE_URL;
const { setPermissions } = useAbility();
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
    router.push('/dashboards/analytics');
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
  toast.success(`Signed in with ${provider === 'google' ? 'Google' : 'GitHub'}`, {
    description: 'OAuth2 PKCE authentication flow simulated.'
  });
  router.push('/dashboards/analytics');
};

const loginPasskey = () => {
  window.localStorage.setItem('vexa-auth-token', 'mock-webauthn-passkey-token');
  toast.success('Passkey assertion verified', {
    description: 'Authenticated passwordlessly via WebAuthn Passkey.'
  });
  router.push('/dashboards/analytics');
};
</script>

<template>
  <div class="bg-body text-foreground grid min-h-screen grid-cols-1 lg:grid-cols-12">
    <!-- Editorial Showcase Left Panel -->
    <div
      class="bg-body border-border hidden flex-col justify-between border-r p-10 lg:col-span-7 lg:flex xl:p-14"
    >
      <!-- Top Brand Mark -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg">
            <Command :size="16" />
          </div>
          <span class="text-sm font-bold tracking-tight">Vexa</span>
          <span
            class="border-border text-muted bg-card rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
          >
            v2.2
          </span>
        </div>
        <span class="text-muted font-mono text-[11px]"> Enterprise Console </span>
      </div>

      <!-- Center Framed Artwork + Editorial Copy -->
      <div class="mx-auto my-auto w-full max-w-lg space-y-6 py-8">
        <div class="border-border bg-card overflow-hidden rounded-2xl border">
          <img
            :src="`${baseUrl}illustrations/auth-showcase.webp`"
            alt="Vexa architectural workspace sculpture"
            class="aspect-[4/3] w-full object-cover"
          />
        </div>
        <div class="space-y-2">
          <h1 class="text-2xl leading-snug font-bold tracking-tight xl:text-3xl">
            Calm control for complex operations.
          </h1>
          <p class="text-secondary text-sm leading-relaxed">
            Analytics, billing, and team operations in one fast, clean workspace.
          </p>
        </div>
      </div>

      <!-- Quiet Footer -->
      <div class="text-muted flex items-center justify-between text-[11px]">
        <span>&copy; 2026 Vexa Systems</span>
        <span class="font-mono">SOC 2 Type II &middot; SSO Ready</span>
      </div>
    </div>

    <!-- Right Auth Form Panel -->
    <div class="bg-card flex items-center justify-center p-6 sm:p-12 lg:col-span-5">
      <div class="vexa-page-enter w-full max-w-sm space-y-5">
        <div>
          <div class="mb-4 flex items-center gap-2 lg:hidden">
            <span
              class="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <Command :size="16" />
            </span>
            <span class="text-sm font-bold tracking-tight">Vexa</span>
          </div>
          <h2 class="text-xl font-bold tracking-tight">Sign in to Vexa</h2>
          <p class="text-muted mt-1 text-xs">Enter your workspace credentials to continue.</p>
        </div>

        <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

        <!-- Socialite OAuth2 & WebAuthn Passkey -->
        <div class="space-y-2.5">
          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="vexa-table-row border-border bg-subtle flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
              @click="loginOAuth('google')"
            >
              Google OAuth
            </button>
            <button
              type="button"
              class="vexa-table-row border-border bg-subtle flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
              @click="loginOAuth('github')"
            >
              GitHub OAuth
            </button>
          </div>
          <button
            type="button"
            class="vexa-table-row border-border bg-subtle text-foreground flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
            @click="loginPasskey"
          >
            <Fingerprint class="text-primary" :size="15" /> Sign in with Passkey (WebAuthn)
          </button>
        </div>

        <div class="relative flex items-center py-1">
          <div class="border-border grow border-t" />
          <span class="text-muted mx-3 shrink text-[11px] tracking-wider uppercase">or email</span>
          <div class="border-border grow border-t" />
        </div>

        <form class="space-y-4" novalidate @submit.prevent="login">
          <VInput
            v-model="email"
            label="Work Email"
            type="email"
            floating
            required
            :error="fieldErrors.email"
          />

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
                <router-link to="/auth/forgot-password" class="text-primary text-[11px] font-medium"
                  >Forgot password?</router-link
                >
              </template>
            </VInput>
          </div>

          <div class="flex items-center justify-between text-xs">
            <VCheckbox v-model="rememberMe" label="Remember session" />
            <router-link
              to="/auth/two-factor"
              class="text-secondary inline-flex items-center gap-1 font-medium"
            >
              <ShieldCheck class="text-primary" :size="13" /> 2FA Challenge
            </router-link>
          </div>

          <VButton type="submit" variant="primary" size="lg" block :loading="loading">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </VButton>
        </form>

        <p class="text-secondary text-center text-xs">
          New here?
          <router-link to="/auth/register" class="text-primary font-semibold">Create an account</router-link>
        </p>
      </div>
    </div>
  </div>
</template>
