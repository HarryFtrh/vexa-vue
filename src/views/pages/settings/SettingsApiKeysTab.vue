<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { ApiTokenItem, WebhookEndpointItem } from '@/data';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { dialog } from '@/composables/useDialog';
import { VBadge, VButton, VCodeBlock, VCopyButton, VInput } from '@/components/ui';
import { Trash2, Webhook } from '@lucide/vue';

const apiTokens = ref<ApiTokenItem[]>([]);
const webhooks = ref<WebhookEndpointItem[]>([]);
const newTokenName = ref('');
const selectedScopes = ref<string[]>(['users:read', 'queue:write']);
const availableScopes = ['users:read', 'queue:write', 'metrics:read', 'cache:flush'];
const plainTextToken = ref('');

const newWebhookUrl = ref('');
const webhookBtnState = ref<'idle' | 'success'>('idle');
const webhookEvents = ref<string[]>(['invoice.paid', 'queue.dlq_alert']);
const availableEvents = ['invoice.paid', 'user.created', 'subscription.updated', 'queue.dlq_alert'];

const loadDeveloperSettings = async () => {
  const [tokRes, whRes] = await Promise.all([vexaClient.tokens.list(), vexaClient.tokens.listWebhooks()]);
  apiTokens.value = tokRes.data;
  webhooks.value = whRes.data;
};

const toggleScope = (scope: string) => {
  selectedScopes.value = selectedScopes.value.includes(scope)
    ? selectedScopes.value.filter((s) => s !== scope)
    : [...selectedScopes.value, scope];
};

const toggleEvent = (ev: string) => {
  webhookEvents.value = webhookEvents.value.includes(ev)
    ? webhookEvents.value.filter((e) => e !== ev)
    : [...webhookEvents.value, ev];
};

const createToken = async () => {
  try {
    const tokenName = newTokenName.value.trim();
    const res = await vexaClient.tokens.create(newTokenName.value, selectedScopes.value);
    plainTextToken.value = res.data.plainTextToken;
    newTokenName.value = '';
    await loadDeveloperSettings();
    dialog.alert({
      title: 'API Token Created',
      description: tokenName
        ? `Token "${tokenName}" has been generated.`
        : 'Your new API bearer token has been generated.',
      tone: 'success',
      timer: 1800
    });
  } catch (err) {
    dialog.error('Failed to create API token', err instanceof VexaValidationError ? err.message : undefined);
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
  dialog.alert({
    title: 'API Token Revoked',
    description: 'The bearer token has been revoked immediately.',
    tone: 'success',
    timer: 1800
  });
};

const addWebhook = async () => {
  try {
    const url = newWebhookUrl.value.trim();
    await vexaClient.tokens.createWebhook(newWebhookUrl.value, webhookEvents.value);
    newWebhookUrl.value = '';
    await loadDeveloperSettings();
    webhookBtnState.value = 'success';
    dialog.alert({
      title: 'Webhook Created',
      description: `Endpoint ${url} has been registered.`,
      tone: 'success',
      timer: 1800
    });
    setTimeout(() => {
      webhookBtnState.value = 'idle';
    }, 2000);
  } catch (err) {
    dialog.error('Invalid webhook URL', err instanceof VexaValidationError ? err.message : undefined);
  }
};

onMounted(loadDeveloperSettings);
</script>

<template>
  <div class="space-y-6">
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
        <VButton
          type="submit"
          variant="primary"
          size="md"
          :state="webhookBtnState"
          state-label="Endpoint Added"
        >
          Add Endpoint
        </VButton>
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
</template>
