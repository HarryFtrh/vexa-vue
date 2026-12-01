<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { validateLogin } from '@/utils/validation';
import { useAbility } from '@/composables/useAbility';
import { toast } from '@/composables/useToast';
import { Command, Fingerprint, ShieldCheck, ArrowUpRight, Lock, Zap, Layers } from '@lucide/vue';
import { VAlert, VButton, VCheckbox, VInput } from '@/components/ui';

const router = useRouter();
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
    description: 'syathir-socialite OAuth2 PKCE callback simulated.'
  });
  router.push('/dashboards/analytics');
};

const loginPasskey = () => {
  window.localStorage.setItem('vexa-auth-token', 'mock-webauthn-passkey-token');
  toast.success('Passkey assertion verified', {
    description: 'Authenticated passwordlessly via syathir-webauthn.'
  });
  router.push('/dashboards/analytics');
};
</script>

<template>
  <div
    class="grid min-h-screen grid-cols-1 lg:grid-cols-12"
    style="background-color: var(--bg-body); color: var(--text-primary)"
  >
    <!-- Studio Showcase Left Panel -->
    <div
      class="relative hidden flex-col justify-between overflow-hidden border-r p-12 lg:col-span-7 lg:flex"
      style="
        background-color: var(--bg-subtle);
        border-color: var(--border-color);
        background-image:
          radial-gradient(
            ellipse 80% 60% at 20% 0%,
            color-mix(in srgb, var(--primary) 18%, transparent),
            transparent 65%
          ),
          radial-gradient(
            circle,
            color-mix(in srgb, var(--border-strong) 45%, transparent) 1px,
            transparent 1px
          );
        background-size:
          100% 100%,
          24px 24px;
      "
    >
      <!-- Top Brand Mark -->
      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div
            class="flex h-9 w-9 items-center justify-center rounded-lg shadow-sm"
            style="background-color: var(--primary); color: var(--primary-foreground)"
          >
            <Command :size="18" />
          </div>
          <div>
            <span class="text-sm font-bold tracking-tight">Vexa Studio</span>
            <span
              class="ml-2 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
              style="
                border-color: var(--border-color);
                color: var(--text-muted);
                background-color: var(--bg-card);
              "
            >
              v2.0
            </span>
          </div>
        </div>
        <div
          class="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium"
          style="
            border-color: var(--border-color);
            background-color: var(--bg-card);
            color: var(--text-secondary);
          "
        >
          <span class="vexa-pulse-dot" style="width: 6px; height: 6px" />
          Multi-Tenant RLS Active
        </div>
      </div>

      <!-- Center Hero + Floating Bento Cards -->
      <div class="relative z-10 my-auto max-w-xl space-y-8 py-8">
        <div class="space-y-3">
          <h1 class="text-4xl leading-[1.12] font-bold tracking-tight">
            Unified workspace for modern SaaS operations.
          </h1>
          <p class="text-sm leading-relaxed" style="color: var(--text-secondary)">
            Powered by shared <code>@vexa/tokens</code> and dual-mode <code>@vexa/sdk</code> built for Syathir
            Multi-Tenant RLS, Passkeys, OAuth2, and TOTP 2FA.
          </p>
        </div>

        <!-- Bento Preview Grid -->
        <div class="grid grid-cols-12 gap-3.5">
          <div class="vexa-card-hero col-span-7 p-4">
            <div class="flex items-center justify-between text-[11px]" style="color: var(--text-secondary)">
              <span class="font-medium">Monthly Recurring Revenue</span>
              <span
                class="inline-flex items-center gap-0.5 font-mono font-semibold"
                style="color: var(--success)"
              >
                <ArrowUpRight :size="12" /> +18.4%
              </span>
            </div>
            <p class="font-mono-num mt-2 text-2xl font-bold tracking-tight">$142,840</p>
            <svg viewBox="0 0 180 36" class="mt-2 h-8 w-full overflow-visible">
              <defs>
                <linearGradient id="login-spark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style="stop-color: var(--primary); stop-opacity: 0.35" />
                  <stop offset="100%" style="stop-color: var(--primary); stop-opacity: 0" />
                </linearGradient>
              </defs>
              <path
                d="M0,30 L26,25 L52,27 L78,18 L104,20 L130,11 L156,13 L180,4 L180,36 L0,36 Z"
                fill="url(#login-spark)"
              />
              <path
                d="M0,30 L26,25 L52,27 L78,18 L104,20 L130,11 L156,13 L180,4"
                fill="none"
                stroke="var(--primary)"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <div class="col-span-5 flex flex-col gap-3.5">
            <div class="vexa-card flex flex-1 flex-col justify-between p-3.5">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium" style="color: var(--text-muted)">API Latency</span>
                <Zap :size="13" style="color: var(--primary)" />
              </div>
              <div class="mt-2 flex items-baseline gap-1.5">
                <span class="font-mono-num text-xl font-bold">14ms</span>
                <span class="font-mono text-[10px]" style="color: var(--success)">p99</span>
              </div>
            </div>
            <div class="vexa-card flex flex-1 flex-col justify-between p-3.5">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium" style="color: var(--text-muted)">Tenant Isolation</span>
                <Layers :size="13" style="color: var(--primary)" />
              </div>
              <p class="mt-1.5 font-mono text-[11px] font-semibold">X-Tenant-Id · RLS</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Security Footer -->
      <div
        class="relative z-10 flex flex-wrap items-center gap-2 text-[11px]"
        style="color: var(--text-muted)"
      >
        <span
          class="inline-flex items-center gap-1 rounded-md border px-2 py-1"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <Lock :size="11" style="color: var(--primary)" /> WebAuthn Passkeys
        </span>
        <span
          class="inline-flex items-center gap-1 rounded-md border px-2 py-1"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <ShieldCheck :size="11" style="color: var(--primary)" /> OAuth2 PKCE &amp; TOTP 2FA
        </span>
      </div>
    </div>

    <!-- Right Auth Form Panel -->
    <div
      class="flex items-center justify-center p-6 sm:p-12 lg:col-span-5"
      style="background-color: var(--bg-card)"
    >
      <div class="vexa-page-enter w-full max-w-sm space-y-5">
        <div>
          <div class="mb-4 flex items-center gap-2 lg:hidden">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg"
              style="background-color: var(--primary); color: var(--primary-foreground)"
            >
              <Command :size="16" />
            </span>
            <span class="text-sm font-bold tracking-tight">Vexa</span>
          </div>
          <h2 class="text-xl font-bold tracking-tight">Sign in to Vexa</h2>
          <p class="mt-1 text-xs" style="color: var(--text-muted)">
            SDK Mode:
            <span class="font-mono font-semibold" style="color: var(--text-primary)">{{
              vexaClient.mode
            }}</span>
          </p>
        </div>

        <VAlert v-if="errorMsg" variant="danger" :description="errorMsg" />

        <!-- Socialite OAuth2 & WebAuthn Passkey -->
        <div class="space-y-2.5">
          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="vexa-table-row flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
              style="border-color: var(--border-color); background: var(--bg-subtle)"
              @click="loginOAuth('google')"
            >
              Google OAuth
            </button>
            <button
              type="button"
              class="vexa-table-row flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
              style="border-color: var(--border-color); background: var(--bg-subtle)"
              @click="loginOAuth('github')"
            >
              GitHub OAuth
            </button>
          </div>
          <button
            type="button"
            class="vexa-table-row flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
            style="
              border-color: var(--border-color);
              background: var(--bg-subtle);
              color: var(--text-primary);
            "
            @click="loginPasskey"
          >
            <Fingerprint :size="15" style="color: var(--primary)" /> Sign in with Passkey (WebAuthn)
          </button>
        </div>

        <div class="relative flex items-center py-1">
          <div class="grow border-t" style="border-color: var(--border-color)" />
          <span class="mx-3 shrink text-[11px] tracking-wider uppercase" style="color: var(--text-muted)"
            >or email</span
          >
          <div class="grow border-t" style="border-color: var(--border-color)" />
        </div>

        <form class="space-y-4" @submit.prevent="login">
          <VInput v-model="email" label="Email" type="email" required :error="fieldErrors.email" />

          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label for="login-password" class="text-xs font-semibold">Password</label>
              <router-link
                to="/auth/forgot-password"
                class="text-xs font-medium"
                style="color: var(--primary)"
                >Forgot password?</router-link
              >
            </div>
            <VInput
              id="login-password"
              v-model="password"
              type="password"
              required
              :error="fieldErrors.password"
            />
          </div>

          <div class="flex items-center justify-between text-xs">
            <VCheckbox v-model="rememberMe" label="Remember session" />
            <router-link
              to="/auth/two-factor"
              class="inline-flex items-center gap-1 font-medium"
              style="color: var(--text-secondary)"
            >
              <ShieldCheck :size="13" style="color: var(--primary)" /> 2FA Challenge
            </router-link>
          </div>

          <VButton type="submit" variant="primary" size="lg" block :loading="loading">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </VButton>
        </form>

        <p class="text-center text-xs" style="color: var(--text-secondary)">
          New here?
          <router-link to="/auth/register" class="font-semibold" style="color: var(--primary)"
            >Create an account</router-link
          >
        </p>
      </div>
    </div>
  </div>
</template>
