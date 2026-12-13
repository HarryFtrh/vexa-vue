<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  API_SCOPE_OPTIONS,
  INITIAL_API_KEYS,
  INITIAL_WEBHOOK_ENDPOINTS,
  INITIAL_WEBHOOK_LOGS,
  WEBHOOK_EVENT_OPTIONS,
  type ApiKeyRow,
  type WebhookEndpoint
} from '@/data';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import {
  VAlert,
  VBadge,
  VButton,
  VCard,
  VCopyButton,
  VDataTable,
  VInput,
  VModal,
  VMultiSelect,
  VPageHeader,
  VRadioGroup,
  VSelect,
  VStatCard,
  VSwitch,
  VTabs,
  VTimeline
} from '@/components/ui';
import { dialog } from '@/composables/useDialog';
import { KeyRound, Plus, Send, Trash2, Webhook } from '@lucide/vue';

const activeTab = ref('keys');
const tabItems = [
  { value: 'keys', label: 'API Keys', badge: 3 },
  { value: 'webhooks', label: 'Webhooks', badge: 2 },
  { value: 'logs', label: 'Delivery Logs' }
];

const scopeOptions = API_SCOPE_OPTIONS;
const eventOptions = WEBHOOK_EVENT_OPTIONS;

const apiKeys = ref<ApiKeyRow[]>(INITIAL_API_KEYS.map((k) => ({ ...k, scopes: [...k.scopes] })));
const webhooks = ref<WebhookEndpoint[]>(
  INITIAL_WEBHOOK_ENDPOINTS.map((w) => ({ ...w, events: [...w.events] }))
);
const deliveryLogs = ref(INITIAL_WEBHOOK_LOGS.map((l) => ({ ...l })));

const keyModalOpen = ref(false);
const keyName = ref('');
const keyEnv = ref('Production');
const keyExpiry = ref('90 days');
const keyScopes = ref<string[]>(['users:read', 'invoices:read']);
const newlyCreatedSecret = ref<string | null>(null);

const webhookModalOpen = ref(false);
const webhookUrl = ref('');
const webhookEvents = ref<string[]>(['invoice.paid']);

const activeKeyCount = computed(() => apiKeys.value.filter((k) => k.status === 'Active').length);

const keyCols = [
  { key: 'name', label: 'Key Name', sortable: true },
  { key: 'prefix', label: 'Token Prefix' },
  { key: 'env', label: 'Environment', sortable: true },
  { key: 'scopes', label: 'Scopes' },
  { key: 'lastUsed', label: 'Last Used' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions', align: 'right' as const }
];

const loadData = async () => {
  if (vexaClient.mode !== 'live') return;
  try {
    const [tokRes, whRes] = await Promise.all([vexaClient.tokens.list(), vexaClient.tokens.listWebhooks()]);
    apiKeys.value = tokRes.data.map((t) => ({
      id: t.id,
      name: t.name,
      prefix: t.prefix,
      env: t.prefix.includes('test') ? 'Sandbox' : 'Production',
      scopes: t.scopes,
      lastUsed: t.lastUsedAt,
      status: 'Active'
    }));
    webhooks.value = whRes.data.map((w) => ({
      id: w.id,
      url: w.url,
      events: w.events,
      active: w.active,
      successRate: '100%',
      lastDelivery: w.active ? 'Ready' : 'Paused'
    }));
  } catch {
    dialog.error('Failed to load API credentials', 'Could not fetch API credentials from backend.');
  }
};

onMounted(loadData);

const createKey = async () => {
  const createdName = keyName.value.trim();
  if (!createdName) {
    dialog.error('Key name required', 'Please enter a name for the API key.');
    return;
  }
  if (vexaClient.mode === 'live') {
    try {
      const res = await vexaClient.tokens.create(createdName, keyScopes.value);
      newlyCreatedSecret.value = res.data.plainTextToken;
      keyName.value = '';
      await loadData();
      dialog.alert({
        title: 'API Key Created',
        description: `API key "${createdName}" has been generated.`,
        tone: 'success',
        timer: 1800
      });
    } catch (err) {
      dialog.error('Failed to create API key', err instanceof VexaValidationError ? err.message : undefined);
    }
    return;
  }
  const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  const envPrefix = keyEnv.value === 'Production' ? 'vx_live_' : 'vx_test_';
  const fullSecret = `${envPrefix}${rand}`;
  newlyCreatedSecret.value = fullSecret;
  apiKeys.value.unshift({
    id: `key_${Date.now()}`,
    name: createdName,
    prefix: `${envPrefix}${rand.slice(0, 4)}...${rand.slice(-4)}`,
    env: keyEnv.value as 'Production' | 'Sandbox',
    scopes: [...keyScopes.value],
    lastUsed: 'Never',
    status: 'Active'
  });
  keyName.value = '';
  dialog.alert({
    title: 'API Key Created',
    description: `API key "${createdName}" has been generated.`,
    tone: 'success',
    timer: 1800
  });
};

const revokeKey = async (row: ApiKeyRow) => {
  const ok = await dialog.confirm({
    title: `Revoke "${row.name}"?`,
    description: 'Applications authenticating with this token will receive HTTP 401 immediately.',
    tone: 'danger',
    confirmText: 'Revoke Key',
    requireText: 'REVOKE'
  });
  if (!ok) return;
  if (vexaClient.mode === 'live') {
    await vexaClient.tokens.revoke(row.id);
    await loadData();
  } else {
    row.status = 'Revoked';
  }
  dialog.alert({
    title: 'API Key Revoked',
    description: `"${row.name}" has been revoked.`,
    tone: 'success',
    timer: 1800
  });
};

const addWebhook = async () => {
  if (!webhookUrl.value.trim().startsWith('https://')) {
    dialog.error('Invalid webhook URL', 'Webhook URL must start with https://');
    return;
  }
  if (vexaClient.mode === 'live') {
    try {
      await vexaClient.tokens.createWebhook(webhookUrl.value.trim(), webhookEvents.value);
      webhookUrl.value = '';
      webhookModalOpen.value = false;
      await loadData();
      dialog.alert({ title: 'Webhook endpoint registered', tone: 'success', timer: 2000 });
    } catch (err) {
      dialog.error(
        'Failed to register webhook',
        err instanceof VexaValidationError ? err.message : undefined
      );
    }
    return;
  }
  webhooks.value.unshift({
    id: `wh_${Date.now()}`,
    url: webhookUrl.value.trim(),
    events: [...webhookEvents.value],
    active: true,
    successRate: '100%',
    lastDelivery: 'Pending first event'
  });
  webhookUrl.value = '';
  webhookModalOpen.value = false;
  dialog.alert({ title: 'Webhook endpoint registered', tone: 'success', timer: 2000 });
};

const buildWebhookCurl = (wh: WebhookEndpoint) => {
  const event = wh.events[0] ?? 'ping';
  const payload = JSON.stringify({ event, id: 'evt_test_01', timestamp: new Date().toISOString() });
  return `curl -X POST ${wh.url} -H "Content-Type: application/json" -H "X-Vexa-Signature: sha256=demo_hmac" -d '${payload}'`;
};

const sendTestEvent = (wh: WebhookEndpoint) => {
  const latency = 75 + Math.floor(Math.random() * 80);
  wh.lastDelivery = `200 OK · ${latency}ms`;
  deliveryLogs.value.unshift({
    id: `dl_${Date.now()}`,
    title: `POST ${wh.events[0] ?? 'ping'} → 200 OK`,
    description: wh.url,
    time: 'Just now',
    tone: 'success',
    badge: `${latency}ms`,
    meta: 'evt_test_ping · manual test delivery'
  });
  dialog.alert({
    title: 'Test webhook delivered (200 OK)',
    description: `${wh.url} responded in ${latency}ms.`,
    tone: 'success',
    timer: 2000
  });
};

const removeWebhook = async (wh: WebhookEndpoint) => {
  const ok = await dialog.confirm({
    title: 'Delete Webhook Endpoint?',
    description: `Stop delivering events to ${wh.url}?`,
    tone: 'danger',
    confirmText: 'Delete Endpoint'
  });
  if (!ok) return;
  if (vexaClient.mode === 'live') {
    await vexaClient.tokens.removeWebhook(wh.id);
    await loadData();
  } else {
    webhooks.value = webhooks.value.filter((w) => w.id !== wh.id);
  }
  dialog.alert({
    title: 'Webhook Deleted',
    description: `${wh.url} has been removed.`,
    tone: 'success',
    timer: 1800
  });
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="API Keys & Webhooks"
      subtitle="Manage scoped API keys, webhook endpoints, and delivery logs."
      live
    >
      <template #actions>
        <VButton variant="secondary" size="sm" @click="webhookModalOpen = true">
          <Webhook :size="14" /> Add Webhook
        </VButton>
        <VButton
          variant="primary"
          size="sm"
          @click="
            newlyCreatedSecret = null;
            keyModalOpen = true;
          "
        >
          <Plus :size="14" /> Generate API Key
        </VButton>
      </template>
    </VPageHeader>

    <div class="vexa-stagger vexa-auto-grid gap-4">
      <VStatCard label="Active API Keys" :value="activeKeyCount" delta="Workspace Scoped" trend="up" hero />
      <VStatCard label="API Requests (24h)" value="128.4k" delta="+14.2%" trend="up" subtitle="99.97% 2xx" />
      <VStatCard
        label="Webhook Success"
        value="99.98%"
        delta="0 DLQ"
        trend="up"
        subtitle="HMAC-SHA256 signed"
      />
      <VStatCard
        label="Avg Delivery p95"
        value="112 ms"
        delta="-18 ms"
        trend="up"
        subtitle="ap-southeast-3"
      />
    </div>

    <VTabs v-model="activeTab" :items="tabItems" />

    <!-- API Keys Table -->
    <VCard
      v-if="activeTab === 'keys'"
      title="Scoped API Credentials"
      subtitle="Keys inherit active workspace permissions automatically"
    >
      <VDataTable :columns="keyCols" :rows="apiKeys" column-toggle>
        <template #cell-name="{ value }">
          <span class="flex items-center gap-2 font-semibold">
            <KeyRound class="text-primary" :size="13" /> {{ value }}
          </span>
        </template>
        <template #cell-prefix="{ value }">
          <code class="text-secondary font-mono text-[11px]">{{ value }}</code>
        </template>
        <template #cell-env="{ value }">
          <VBadge :variant="value === 'Production' ? 'primary' : 'neutral'">{{ value }}</VBadge>
        </template>
        <template #cell-scopes="{ value }">
          <div class="flex flex-wrap gap-1">
            <VBadge v-for="s in (value as string[]).slice(0, 2)" :key="s" variant="info">{{ s }}</VBadge>
            <VBadge v-if="(value as string[]).length > 2" variant="neutral">
              +{{ (value as string[]).length - 2 }}
            </VBadge>
          </div>
        </template>
        <template #cell-status="{ value }">
          <VBadge :variant="value === 'Active' ? 'success' : 'danger'">{{ value }}</VBadge>
        </template>
        <template #cell-actions="{ row }">
          <VButton
            v-if="(row as ApiKeyRow).status === 'Active'"
            variant="ghost"
            size="xs"
            @click="revokeKey(row as ApiKeyRow)"
          >
            <Trash2 class="text-danger" :size="13" /> Revoke
          </VButton>
          <span v-else class="text-muted text-[11px]">Revoked</span>
        </template>
      </VDataTable>
    </VCard>

    <!-- Webhooks List -->
    <div v-else-if="activeTab === 'webhooks'" class="space-y-4">
      <VCard v-for="wh in webhooks" :key="wh.id" padding="md">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="min-w-0 flex-1 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <VBadge :variant="wh.active ? 'success' : 'neutral'">
                {{ wh.active ? 'Listening' : 'Paused' }}
              </VBadge>
              <code class="truncate font-mono text-xs font-semibold">{{ wh.url }}</code>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <VBadge v-for="ev in wh.events" :key="ev" variant="primary">{{ ev }}</VBadge>
            </div>
            <p class="text-muted font-mono text-[11px]">
              Success rate: {{ wh.successRate }} · Last: {{ wh.lastDelivery }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <VSwitch v-model="wh.active" label="Enabled" />
            <VCopyButton :value="buildWebhookCurl(wh)" label="Copy cURL" />
            <VButton variant="secondary" size="xs" @click="sendTestEvent(wh)">
              <Send :size="12" /> Send Test
            </VButton>
            <VButton variant="ghost" size="xs" @click="removeWebhook(wh)">
              <Trash2 class="text-danger" :size="13" />
            </VButton>
          </div>
        </div>
      </VCard>
    </div>

    <!-- Delivery Logs -->
    <VCard
      v-else
      title="Recent Webhook Deliveries"
      subtitle="Real-time audit trail of outbound HTTP webhook attempts"
    >
      <VTimeline :items="deliveryLogs" />
    </VCard>

    <!-- Generate API Key Modal -->
    <VModal v-model:open="keyModalOpen" title="Generate API Key">
      <div v-if="newlyCreatedSecret" class="space-y-4">
        <VAlert
          variant="warning"
          title="Save this secret token now"
          description="For security, Vexa will not display this full key again after you close this modal."
        />
        <div class="border-border bg-subtle flex items-center justify-between gap-2 rounded-lg border p-3">
          <code class="truncate font-mono text-xs font-semibold">{{ newlyCreatedSecret }}</code>
          <VCopyButton :value="newlyCreatedSecret" label="Copy" />
        </div>
      </div>

      <div v-else class="space-y-4">
        <VInput v-model="keyName" label="Key Name" placeholder="e.g. Warehouse Inventory Sync" />
        <VRadioGroup
          v-model="keyEnv"
          label="Environment"
          :options="[
            { value: 'Production', label: 'Production', description: 'Live tenant data (vx_live_)' },
            { value: 'Sandbox', label: 'Sandbox', description: 'Testing & CI only (vx_test_)' }
          ]"
        />
        <VMultiSelect v-model="keyScopes" label="Permission Scopes" :options="scopeOptions" />
        <VSelect
          v-model="keyExpiry"
          label="Expiration"
          :options="['30 days', '90 days', '1 year', 'Never expire']"
        />
      </div>

      <template #footer>
        <VButton variant="secondary" @click="keyModalOpen = false">
          {{ newlyCreatedSecret ? 'Done' : 'Cancel' }}
        </VButton>
        <VButton v-if="!newlyCreatedSecret" variant="primary" @click="createKey"> Generate Key </VButton>
      </template>
    </VModal>

    <!-- Add Webhook Modal -->
    <VModal v-model:open="webhookModalOpen" title="Register Webhook Endpoint">
      <div class="space-y-4">
        <VInput
          v-model="webhookUrl"
          label="Endpoint URL (HTTPS)"
          placeholder="https://api.yourdomain.com/webhooks/vexa"
        />
        <VMultiSelect v-model="webhookEvents" label="Subscribed Events" :options="eventOptions" />
      </div>
      <template #footer>
        <VButton variant="secondary" @click="webhookModalOpen = false">Cancel</VButton>
        <VButton variant="primary" @click="addWebhook">Save Endpoint</VButton>
      </template>
    </VModal>
  </div>
</template>
