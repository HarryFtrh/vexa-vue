<script setup lang="ts">
import { VBadge, VButton, VCard, VPageHeader, VStatCard } from '@/components/ui';
import { toast } from '@/composables/useToast';
import { Layers, Palette, ShieldCheck, Sparkles } from '@lucide/vue';

const stats = [
  { label: 'UI Components', value: '64', delta: '5 Layers', trend: 'up' as const, icon: Layers },
  { label: 'Theme Modes', value: '3', delta: 'Light · Dark · Semi', trend: 'up' as const, icon: Palette },
  { label: 'Auth & RBAC', value: 'Ready', delta: 'Zod v4 + SDK', trend: 'up' as const, icon: ShieldCheck }
];

const showHello = () => {
  toast.success('Vexa Starter Kit is ready', {
    description: 'Start adding your routes in src/router/index.ts and views in src/views/.'
  });
};
</script>

<template>
  <div class="space-y-6">
    <VPageHeader
      title="Dashboard"
      subtitle="Clean Vue 3 starter workspace with 64 UI components, ERP utilities, themes, and routing ready to build on."
    >
      <template #actions>
        <VButton variant="primary" size="sm" @click="showHello"> <Sparkles :size="14" /> Test Toast </VButton>
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <VStatCard
        v-for="item in stats"
        :key="item.label"
        :label="item.label"
        :value="item.value"
        :delta="item.delta"
        :trend="item.trend"
      >
        <template #icon>
          <component :is="item.icon" :size="16" />
        </template>
      </VStatCard>
    </div>

    <VCard title="Start Building" subtitle="Your application canvas starts here.">
      <div class="space-y-3 text-xs" style="color: var(--text-secondary)">
        <p>
          All <strong>48 UI components</strong> are available via <code>@/components/ui</code> (including
          <code>VDataTable</code> powered by TanStack Table v9, Floating UI overlays, and AutoAnimate).
        </p>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          <VBadge variant="primary">⌘K Command Palette</VBadge>
          <VBadge variant="neutral">B Toggle Sidebar</VBadge>
          <VBadge variant="neutral">T Cycle Theme</VBadge>
          <VBadge variant="neutral">? Shortcuts</VBadge>
        </div>
      </div>
    </VCard>
  </div>
</template>
