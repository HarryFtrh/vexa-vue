<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { ApiTokenItem, WebhookEndpointItem } from '@/data';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import AppearanceStudio from '@/components/layout/AppearanceStudio.vue';
import {
  VBadge,
  VButton,
  VCodeBlock,
  VCopyButton,
  VInput,
  VPageHeader,
  VStatusBar,
  VSwitch,
  VTabs
} from '@/components/ui';
import { KeyRound, ShieldCheck, Fingerprint, Webhook, Trash2, Plus } from '@lucide/vue';

type SettingsTab = 'account' | 'appearance' | 'security' | 'api-keys' | 'notifications';

const tabs: Array<{ value: SettingsTab; label: string }> = [
  { value: 'account', label: 'Account' },
  { value: 'appearance', label: 'Appearance & Theme' },
  { value: 'security', label: 'Security & 2FA' },
  { value: 'api-keys', label: 'API Keys & Webhooks' },
  { value: 'notifications', label: 'Notifications' }
];

const route = useRoute();
const tab = ref<SettingsTab>(route.query.tab === 'appearance' ? 'appearance' : 'account');

watch(
  () => route.query.tab,
  (q) => {
    if (q === 'appearance') tab.value = 'appearance';
  }
);
const profile = ref({
  firstName: 'Harry',
  lastName: 'Admin',
  email: 'harry@vexa.dev',
  org: 'Vexa Digital Corp',
  phone: '+62 812 3456 7890'
});

const totpEnabled = ref(true);
const totpSecret = 'JBSWY3DPEHPK3PXP';
const currentPassword = ref('');
const newPassword = ref('');
const notif = ref({ invoices: true, digest: true, alerts: true });
const passkeys = ref([
  { id: 'pk-1', name: 'Windows Hello · DESKTOP-J1VCHR1', addedAt: '2026-10-12' },
  { id: 'pk-2', name: 'YubiKey 5C NFC Hardware Key', addedAt: '2026-11-01' }
]);

const apiTokens = ref<ApiTokenItem[]>([]);
const webhooks = ref<WebhookEndpointItem[]>([]);
const newTokenName = ref('');
const selectedScopes = ref<string[]>(['users:read', 'queue:write']);
const availableScopes = ['users:read', 'queue:write', 'metrics:read', 'cache:flush'];
const plainTextToken = ref('');

const newWebhookUrl = ref('');
const webhookEvents = ref<string[]>(['invoice.paid', 'queue.dlq_alert']);
const availableEvents = ['invoice.paid', 'user.created', 'subscription.updated', 'queue.dlq_alert'];

const loadDeveloperSettings = async () => {
  const [tokRes, whRes] = await Promise.all([vexaClient.tokens.list(), vexaClient.tokens.listWebhooks()]);
  apiTokens.value = tokRes.data;
  webhooks.value = whRes.data;
};

const saveBtnState = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');
const lastSavedAt = ref('Just now');

const save = () => {
  saveBtnState.value = 'loading';
  saveStatus.value = 'saving';
  lastSavedAt.value = '';
  setTimeout(() => {
    saveBtnState.value = 'success';
    saveStatus.value = 'saved';
    lastSavedAt.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTimeout(() => {
      saveBtnState.value = 'idle';
    }, 1800);
  }, 450);
};

const toggleTotp = async () => {
  if (totpEnabled.value) {
    const ok = await dialog.confirm({
      title: 'Disable Two-Factor Authentication?',
      description: 'Your account will no longer require a TOTP verification code on sign-in.',
      tone: 'warning',
      confirmText: 'Disable 2FA'
    });
    if (!ok) return;
  }
  totpEnabled.value = !totpEnabled.value;
  toast.success(totpEnabled.value ? 'TOTP 2FA enabled' : 'TOTP 2FA disabled', {
    description: 'Updated TOTP Authenticator configuration.'
  });
};

const registerPasskey = () => {
  const item = {
    id: `pk-${Date.now()}`,
    name: `Passkey Credential #${passkeys.value.length + 1}`,
    addedAt: new Date().toISOString().slice(0, 10)
  };
  passkeys.value = [item, ...passkeys.value];
  toast.success('Passkey registered', {
    description: `${item.name} registered via WebAuthn Passkey.`
  });
};

const toggleScope = (scope: string) => {
  if (selectedScopes.value.includes(scope)) {
    selectedScopes.value = selectedScopes.value.filter((s) => s !== scope);
  } else {
    selectedScopes.value = [...selectedScopes.value, scope];
  }
};

const toggleEvent = (ev: string) => {
  if (webhookEvents.value.includes(ev)) {
    webhookEvents.value = webhookEvents.value.filter((e) => e !== ev);
  } else {
    webhookEvents.value = [...webhookEvents.value, ev];
  }
};

const createToken = async () => {
  try {
    const res = await vexaClient.tokens.create(newTokenName.value, selectedScopes.value);
    plainTextToken.value = res.data.plainTextToken;
    newTokenName.value = '';
    await loadDeveloperSettings();
    toast.success('Bearer API token generated', {
      description: 'Copy your secret token now — it will not be shown again.'
    });
  } catch (err) {
    toast.error('Failed to create API token', {
      description: err instanceof VexaValidationError ? err.message : undefined
    });
  }
};

const revokeToken = async (id: string) => {
  const ok = await dialog.confirm({
    title: 'Revoke API Token?',
    description: 'Any services using this bearer token will lose access immediately.',
    tone: 'danger',
    confirmText: 'Revoke Token'
  });
  if (!ok) return;
  await vexaClient.tokens.revoke(id);
  await loadDeveloperSettings();
  toast.success('API token revoked');
};

const addWebhook = async () => {
  try {
    await vexaClient.tokens.createWebhook(newWebhookUrl.value, webhookEvents.value);
    newWebhookUrl.value = '';
    await loadDeveloperSettings();
    toast.success('Webhook endpoint registered', {
      description: 'Payloads will be signed with HMAC-SHA256 (`X-Vexa-Signature`).'
    });
  } catch (err) {
    toast.error('Invalid webhook URL', {
      description: err instanceof VexaValidationError ? err.message : undefined
    });
  }
};

onMounted(loadDeveloperSettings);
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="Workspace Settings"
      subtitle="Manage account profile, password, two-factor auth, passkeys, and API tokens."
    />

    <VTabs v-model="tab" variant="underline" :items="tabs" />

    <!-- Appearance & Theme Studio Tab -->
    <AppearanceStudio v-if="tab === 'appearance'" />

    <!-- Account Tab -->
    <div v-else-if="tab === 'account'" class="vexa-card p-6">
      <form class="space-y-4" @submit.prevent="save">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput v-model="profile.firstName" label="First Name" />
          <VInput v-model="profile.lastName" label="Last Name" />
          <VInput v-model="profile.email" label="Email" type="email" />
          <VInput v-model="profile.org" label="Organization" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <VButton
            type="submit"
            variant="primary"
            size="md"
            :state="saveBtnState"
            :state-label="
              saveBtnState === 'loading' ? 'Saving...' : saveBtnState === 'success' ? 'Saved' : ''
            "
          >
            Save Changes
          </VButton>
          <VStatusBar :status="saveStatus" :timestamp="lastSavedAt" />
        </div>
      </form>
    </div>

    <!-- Security, TOTP 2FA, & Passkeys -->
    <div v-else-if="tab === 'security'" class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="vexa-card space-y-4 p-6">
        <div class="flex items-center gap-2">
          <KeyRound class="text-primary" :size="17" />
          <h2 class="text-sm font-semibold">Change Password</h2>
        </div>
        <form class="space-y-4" @submit.prevent="save">
          <VInput v-model="currentPassword" label="Current Password" type="password" placeholder="••••••••" />
          <VInput v-model="newPassword" label="New Password" type="password" placeholder="Minimum 8 chars" />
          <VButton type="submit" variant="primary" size="md">Update Password</VButton>
        </form>
      </div>

      <div class="space-y-5">
        <div class="vexa-card space-y-3 p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <ShieldCheck class="text-success" :size="17" />
              <h2 class="text-sm font-semibold">Two-Factor Authentication (TOTP)</h2>
            </div>
            <VBadge :variant="totpEnabled ? 'success' : 'neutral'">
              {{ totpEnabled ? 'Enabled' : 'Disabled' }}
            </VBadge>
          </div>
          <p class="text-secondary text-xs">
            RFC 6238 Authenticator secret (<code class="font-mono">RFC 6238 TOTP</code>):
          </p>
          <div class="bg-subtle border-border flex items-center justify-between rounded-lg border px-3 py-2">
            <code class="font-mono text-xs font-semibold">{{ totpSecret }}</code>
            <VCopyButton
              :value="totpSecret"
              label="Copy Key"
              size="xs"
              variant="ghost"
              @copied="toast.success('TOTP secret copied')"
            />
          </div>
          <div class="flex items-center gap-3 pt-1">
            <VButton variant="secondary" size="sm" @click="toggleTotp">
              {{ totpEnabled ? 'Disable 2FA' : 'Enable 2FA' }}
            </VButton>
            <router-link to="/auth/two-factor" class="text-primary text-xs font-medium">
              Test 2FA Challenge →
            </router-link>
          </div>
        </div>

        <div class="vexa-card space-y-3 p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Fingerprint class="text-primary" :size="17" />
              <h2 class="text-sm font-semibold">Hardware &amp; Biometric Passkeys</h2>
            </div>
            <VButton variant="secondary" size="xs" @click="registerPasskey">
              <Plus :size="13" /> Add Passkey
            </VButton>
          </div>
          <div class="border-border divide-y rounded-lg border">
            <div
              v-for="pk in passkeys"
              :key="pk.id"
              class="flex items-center justify-between px-3.5 py-2.5 text-xs"
            >
              <span class="font-medium">{{ pk.name }}</span>
              <span class="font-mono-num text-muted">Added {{ pk.addedAt }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- API Keys & Webhooks Tab -->
    <div v-else-if="tab === 'api-keys'" class="space-y-6">
      <div class="vexa-card space-y-4 p-6">
        <div>
          <h2 class="text-sm font-semibold">
            Personal Bearer API Tokens (<code class="font-mono">Authorization: Bearer sya_live_...</code>)
          </h2>
          <p class="text-muted mt-0.5 text-xs">
            Scoped API tokens for CLI runners, CI/CD pipelines, and Kiri workers.
          </p>
        </div>

        <VCodeBlock
          v-if="plainTextToken"
          label="New Bearer Token (copy now — shown once)"
          :code="plainTextToken"
        />

        <form class="flex flex-wrap items-end gap-3" @submit.prevent="createToken">
          <div class="w-full flex-1 sm:w-auto sm:min-w-[220px]">
            <VInput v-model="newTokenName" label="Token Name" placeholder="e.g. Kiri Production Worker" />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-for="sc in availableScopes"
              :key="sc"
              type="button"
              class="vexa-btn-press cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px]"
              :class="
                selectedScopes.includes(sc)
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border text-muted'
              "
              @click="toggleScope(sc)"
            >
              {{ sc }}
            </button>
          </div>
          <VButton type="submit" variant="primary" size="md">Generate Token</VButton>
        </form>

        <div class="border-border divide-y rounded-lg border">
          <div
            v-for="tok in apiTokens"
            :key="tok.id"
            class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
          >
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="font-semibold">{{ tok.name }}</span>
                <code class="bg-subtle text-secondary rounded px-1.5 py-0.5 font-mono text-[11px]">
                  {{ tok.prefix }}
                </code>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <VBadge v-for="s in tok.scopes" :key="s" variant="neutral">{{ s }}</VBadge>
                <span class="text-muted text-[11px]">· Last used {{ tok.lastUsedAt }}</span>
              </div>
            </div>
            <VButton variant="danger" size="xs" @click="revokeToken(tok.id)">
              <Trash2 :size="12" /> Revoke
            </VButton>
          </div>
        </div>
      </div>

      <!-- HMAC-SHA256 Webhooks -->
      <div class="vexa-card space-y-4 p-6">
        <div class="flex items-center gap-2">
          <Webhook class="text-primary" :size="17" />
          <div>
            <h2 class="text-sm font-semibold">
              Outbound Webhook Endpoints (<code class="font-mono">HMAC-SHA256</code>)
            </h2>
            <p class="text-muted text-xs">
              Every delivery includes <code class="font-mono">X-Vexa-Signature</code> &amp;
              <code class="font-mono">X-Vexa-Timestamp</code> replay protection.
            </p>
          </div>
        </div>

        <form class="flex flex-wrap items-end gap-3" @submit.prevent="addWebhook">
          <div class="w-full flex-1 sm:w-auto sm:min-w-[240px]">
            <VInput
              v-model="newWebhookUrl"
              label="Payload URL"
              placeholder="https://api.example.com/webhooks/vexa"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-for="ev in availableEvents"
              :key="ev"
              type="button"
              class="vexa-btn-press cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px]"
              :class="
                webhookEvents.includes(ev)
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border text-muted'
              "
              @click="toggleEvent(ev)"
            >
              {{ ev }}
            </button>
          </div>
          <VButton type="submit" variant="primary" size="md">Add Endpoint</VButton>
        </form>

        <div class="border-border divide-y rounded-lg border">
          <div
            v-for="wh in webhooks"
            :key="wh.id"
            class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
          >
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono font-semibold break-all">{{ wh.url }}</span>
                <VBadge :variant="wh.active ? 'success' : 'neutral'">{{
                  wh.active ? 'Active' : 'Paused'
                }}</VBadge>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <VBadge v-for="ev in wh.events" :key="ev" variant="info">{{ ev }}</VBadge>
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              <code class="bg-subtle text-secondary rounded px-2 py-1 font-mono text-[11px]">
                {{ wh.secretPreview }}
              </code>
              <VCopyButton :value="wh.secretPreview" size="xs" variant="ghost" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Notifications Tab -->
    <div v-else class="vexa-card space-y-3 p-6 text-xs">
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Email notifications for new invoices</span>
        <VSwitch v-model="notif.invoices" aria-label="Email notifications for new invoices" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Weekly analytics digest</span>
        <VSwitch v-model="notif.digest" aria-label="Weekly analytics digest" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Security alerts &amp; Dead-Letter Queue threshold warnings</span>
        <VSwitch v-model="notif.alerts" aria-label="Security alerts and DLQ warnings" />
      </div>
    </div>
  </div>
</template>
