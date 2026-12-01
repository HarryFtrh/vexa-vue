<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { FeatureFlagItem } from '@vexa/mock-data';
import { vexaClient } from '@/lib/sdk';
import { useTenant } from '@/composables/useTenant';
import { toast } from '@/composables/useToast';
import { VBadge, VEmptyState, VPageHeader, VSearchInput, VSwitch } from '@/components/ui';
import { ToggleRight, Sliders } from '@lucide/vue';

const { tenant } = useTenant();
const flags = ref<FeatureFlagItem[]>([]);
const search = ref('');
const loading = ref(false);

const filteredFlags = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return flags.value;
  return flags.value.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.key.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q)
  );
});

const scopeVariant = (scope: FeatureFlagItem['scope']) => {
  if (scope === 'global') return 'primary';
  if (scope === 'tenant') return 'info';
  return 'warning';
};

const loadFlags = async () => {
  loading.value = true;
  try {
    const res = await vexaClient.features.list();
    flags.value = res.data;
  } finally {
    loading.value = false;
  }
};

const toggleEnabled = async (flag: FeatureFlagItem) => {
  try {
    const res = await vexaClient.features.update(flag.key, { enabled: !flag.enabled });
    flags.value = flags.value.map((f) => (f.key === flag.key ? res.data : f));
    toast.success(`Feature ${res.data.enabled ? 'enabled' : 'disabled'}`, {
      description: `${res.data.key} updated for ${tenant.tenantName}.`
    });
  } catch {
    toast.error('Failed to update feature flag');
  }
};

const updateRollout = async (flag: FeatureFlagItem, rawVal: string) => {
  const pct = Number(rawVal);
  try {
    const res = await vexaClient.features.update(flag.key, { rolloutPct: pct });
    flags.value = flags.value.map((f) => (f.key === flag.key ? res.data : f));
    toast.success('Rollout percentage updated', {
      description: `${res.data.key} set to ${res.data.rolloutPct}% progressive rollout.`
    });
  } catch {
    toast.error('Failed to update rollout percentage');
  }
};

onMounted(loadFlags);
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Feature Flags (Pennant)"
      subtitle="Runtime feature gates backed by syathir-features — Global, Tenant-scoped, and Percentage rollouts"
    >
      <template #actions>
        <div class="w-56">
          <VSearchInput v-model="search" placeholder="Filter flags..." />
        </div>
        <VBadge v-if="loading" variant="info">Syncing...</VBadge>
        <VBadge :variant="vexaClient.mode === 'live' ? 'success' : 'neutral'">
          SDK: {{ vexaClient.mode === 'live' ? 'Live Syathir API' : 'Mock Mode' }}
        </VBadge>
      </template>
    </VPageHeader>

    <VEmptyState
      v-if="!loading && filteredFlags.length === 0"
      title="No matching feature flags"
      description="Try clearing the search query to see all configured runtime flags."
    />

    <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div
        v-for="flag in filteredFlags"
        :key="flag.key"
        class="vexa-card flex flex-col justify-between gap-4 p-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-sm font-semibold tracking-tight" style="color: var(--text-primary)">
                {{ flag.name }}
              </h2>
              <VBadge :variant="scopeVariant(flag.scope)">{{ flag.scope }}</VBadge>
            </div>
            <div>
              <code
                class="rounded px-1.5 py-0.5 font-mono text-[11px]"
                style="background: var(--bg-subtle); color: var(--text-secondary)"
              >
                {{ flag.key }}
              </code>
              <span class="ml-2 text-[11px]" style="color: var(--text-muted)">
                Updated {{ flag.updatedAt }}
              </span>
            </div>
            <p class="pt-1 text-xs leading-relaxed" style="color: var(--text-secondary)">
              {{ flag.description }}
            </p>
          </div>

          <VSwitch
            :model-value="flag.enabled"
            :aria-label="`Toggle ${flag.name}`"
            @update:model-value="toggleEnabled(flag)"
          />
        </div>

        <div
          v-if="flag.scope === 'percentage'"
          class="space-y-2 rounded-lg border p-3"
          style="background: var(--bg-subtle); border-color: var(--border-color)"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="inline-flex items-center gap-1.5 font-medium" style="color: var(--text-secondary)">
              <Sliders :size="13" /> Progressive Rollout Weight
            </span>
            <span class="font-mono-num font-bold" style="color: var(--primary)">
              {{ flag.rolloutPct }}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            :value="flag.rolloutPct"
            :disabled="!flag.enabled"
            class="w-full cursor-pointer accent-[var(--primary)] disabled:opacity-40"
            @change="updateRollout(flag, ($event.target as HTMLInputElement).value)"
          />
        </div>

        <div
          v-else
          class="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
          style="background: var(--bg-subtle); border-color: var(--border-color); color: var(--text-muted)"
        >
          <span class="inline-flex items-center gap-1.5">
            <ToggleRight :size="14" />
            {{
              flag.scope === 'tenant'
                ? `Scoped to ${tenant.tenantName}`
                : 'Active for 100% of cluster traffic'
            }}
          </span>
          <span class="font-mono-num font-semibold">{{ flag.enabled ? 'ON' : 'OFF' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
