<script setup lang="ts">
import { computed, ref } from 'vue';
import type { EChartsCoreOption } from 'echarts/core';
import { CRM_DATA } from '@vexa/mock-data';
import { getChartPalette } from '@vexa/tokens';
import { useTheme } from '@/composables/useTheme';
import { VBadge, VCard, VEChart, VPageHeader, VProgress, VSegmented, VStatCard } from '@/components/ui';
import { TrendingUp, Target, Wallet, Activity } from '@lucide/vue';

const { theme } = useTheme();

type TabKey = keyof typeof CRM_DATA.earningTabs;
const activeTab = ref<TabKey>('Pipeline');
const tabs: TabKey[] = ['Pipeline', 'Closed', 'Expansion', 'Churn'];
const txFilter = ref<'All' | 'Settled' | 'Pending' | 'Failed'>('All');
const kpiIcons = [Wallet, TrendingUp, Target, Activity];

const filteredTx = computed(() =>
  txFilter.value === 'All'
    ? CRM_DATA.transactions
    : CRM_DATA.transactions.filter((tx) => tx.status === txFilter.value)
);

const velocityOption = computed<EChartsCoreOption>(() => {
  const { primary, muted, grid, card, text } = getChartPalette(theme.mode, theme.preset);
  const vals = CRM_DATA.earningTabs[activeTab.value];
  const maxV = Math.max(...vals);
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: card,
      borderColor: grid,
      textStyle: { color: text, fontSize: 12 },
      axisPointer: { type: 'shadow' }
    },
    grid: { top: 24, right: 14, bottom: 26, left: 42 },
    xAxis: {
      type: 'category',
      data: CRM_DATA.months,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: muted, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: muted, fontSize: 11, formatter: '${value}k' }
    },
    series: [
      {
        name: activeTab.value,
        type: 'bar',
        barMaxWidth: 26,
        data: vals.map((v) => ({
          value: v,
          itemStyle: { color: v === maxV ? primary : `${primary}45`, borderRadius: [6, 6, 2, 2] }
        }))
      },
      {
        name: 'Monthly Avg',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, type: 'dashed', color: '#0ea5e9' },
        data: vals.map(() => avg)
      }
    ]
  };
});
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Revenue & Pipeline"
      subtitle="Enterprise deal velocity, billing ledger, and weighted close forecast."
    >
      <template #actions>
        <router-link
          to="/apps/invoice"
          class="vexa-table-row rounded-md border px-3 py-1.5 text-xs font-medium"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          Billing Ledger
        </router-link>
        <router-link
          to="/apps/kanban"
          class="vexa-btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
        >
          Open Pipeline Board
        </router-link>
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VStatCard
        v-for="(m, idx) in CRM_DATA.metrics"
        :key="m.id"
        :label="m.label"
        :value="m.value"
        :subtitle="m.subtitle"
        :delta="m.delta"
        :trend="m.trend"
        :hero="idx === 0"
      >
        <template #icon><component :is="kpiIcons[idx % kpiIcons.length]" :size="14" /></template>
      </VStatCard>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <VCard
        class="xl:col-span-7"
        title="Monthly Velocity"
        subtitle="Interactive ECharts stage breakdown ($k) with mean baseline"
      >
        <template #actions>
          <VSegmented v-model="activeTab" :options="tabs" />
        </template>
        <VEChart :option="velocityOption" height="240px" />
      </VCard>

      <VCard class="xl:col-span-5" title="Enterprise Pipeline" subtitle="Weighted close probability">
        <template #actions>
          <VBadge variant="primary">{{ CRM_DATA.deals.length }} active</VBadge>
        </template>
        <div class="space-y-3.5">
          <div
            v-for="deal in CRM_DATA.deals"
            :key="deal.account"
            class="rounded-lg border p-3 transition hover:border-[var(--border-strong)]"
            style="
              border-color: var(--border-color);
              background-color: color-mix(in srgb, var(--bg-subtle) 45%, transparent);
            "
          >
            <div class="flex items-center justify-between text-xs">
              <div class="min-w-0">
                <p class="truncate font-semibold">{{ deal.account }}</p>
                <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">
                  {{ deal.stage }} · {{ deal.owner }}
                </p>
              </div>
              <div class="ml-3 shrink-0 text-right">
                <p class="font-mono-num font-semibold">{{ deal.value }}</p>
                <p class="font-mono text-[10px]" style="color: var(--primary)">{{ deal.probability }}%</p>
              </div>
            </div>
            <div class="mt-2.5">
              <VProgress :value="deal.probability" />
            </div>
          </div>
        </div>
      </VCard>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <VCard class="overflow-x-auto xl:col-span-7" title="Billing Ledger">
        <template #actions>
          <VSegmented v-model="txFilter" :options="['All', 'Settled', 'Pending', 'Failed']" />
        </template>
        <table class="w-full text-left text-xs">
          <thead>
            <tr
              class="border-b text-[10px] tracking-wider uppercase"
              style="border-color: var(--border-color); color: var(--text-muted)"
            >
              <th class="pb-2.5 pl-2">Ref</th>
              <th class="pb-2.5">Account</th>
              <th class="pb-2.5">Date</th>
              <th class="pb-2.5">Status</th>
              <th class="pr-2 pb-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            <tr v-for="tx in filteredTx" :key="tx.id" class="vexa-table-row">
              <td class="py-3 pl-2 font-mono text-[11px]" style="color: var(--text-muted)">{{ tx.id }}</td>
              <td class="py-3">
                <p class="font-semibold">{{ tx.account }}</p>
                <p class="text-[11px]" style="color: var(--text-muted)">{{ tx.method }}</p>
              </td>
              <td class="py-3" style="color: var(--text-secondary)">{{ tx.date }}</td>
              <td class="py-3">
                <VBadge
                  :variant="
                    tx.status === 'Settled' ? 'success' : tx.status === 'Failed' ? 'danger' : 'warning'
                  "
                >
                  {{ tx.status }}
                </VBadge>
              </td>
              <td class="font-mono-num py-3 pr-2 text-right font-semibold">{{ tx.amount }}</td>
            </tr>
          </tbody>
        </table>
      </VCard>

      <VCard class="xl:col-span-5" title="Activity Feed">
        <ol class="relative ml-2 space-y-5 border-l" style="border-color: var(--border-color)">
          <li v-for="item in CRM_DATA.timeline" :key="item.title" class="relative pl-5">
            <span
              class="absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full ring-4"
              :style="{ backgroundColor: `var(--${item.color})`, '--tw-ring-color': 'var(--bg-card)' }"
            />
            <div class="flex items-center justify-between gap-2 text-xs">
              <p class="font-semibold">{{ item.title }}</p>
              <span class="shrink-0 font-mono text-[10px]" style="color: var(--text-muted)">{{
                item.time
              }}</span>
            </div>
            <p class="mt-0.5 text-xs leading-relaxed" style="color: var(--text-secondary)">{{ item.desc }}</p>
          </li>
        </ol>
      </VCard>
    </div>
  </div>
</template>
