<script setup lang="ts">
import { computed, ref } from 'vue';
import type { EChartsCoreOption } from 'echarts/core';
import { ANALYTICS_DATA } from '@/data';
import { exportToCsv } from '@/sdk';
import { getChartPalette } from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import { toast } from '@/composables/useToast';
import { startDashboardTour } from '@/utils/tour';
import VBadge from '@/components/ui/primitives/VBadge.vue';
import VButton from '@/components/ui/primitives/VButton.vue';
import VCard from '@/components/ui/primitives/VCard.vue';
import VEChart from '@/components/ui/widgets/VEChart.vue';
import VPageHeader from '@/components/ui/navigation/VPageHeader.vue';
import VProgress from '@/components/ui/primitives/VProgress.vue';
import VSegmented from '@/components/ui/navigation/VSegmented.vue';
import VTimeline from '@/components/ui/widgets/VTimeline.vue';
import {
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Circle,
  DollarSign,
  Download,
  Layers,
  TrendingUp,
  X,
  Zap
} from '@lucide/vue';

const ONBOARDING_KEY = 'vexa-onboarding-dismissed-v1';
const onboardingDismissed = ref(
  typeof window !== 'undefined' && window.localStorage.getItem(ONBOARDING_KEY) === '1'
);
const onboardingTasks = ref([
  { id: 't1', label: 'Configure tenant branding & dark theme', to: '/ui/tokens', done: true },
  { id: 't2', label: 'Review active Enterprise billing & quotas', to: '/pages/billing', done: true },
  { id: 't3', label: 'Generate scoped API key & test webhook', to: '/system/api-keys', done: false },
  { id: 't4', label: 'Invite workspace operators & assign RBAC', to: '/apps/users', done: false }
]);
const onboardingPct = computed(() =>
  Math.round((onboardingTasks.value.filter((t) => t.done).length / onboardingTasks.value.length) * 100)
);
const dismissOnboarding = () => {
  onboardingDismissed.value = true;
  if (typeof window !== 'undefined') window.localStorage.setItem(ONBOARDING_KEY, '1');
};

const kpiIcons = [DollarSign, Layers, TrendingUp, Zap];

type RangeKey = keyof typeof ANALYTICS_DATA.ranges;
const { theme } = useTheme();
const range = ref<RangeKey>('7D');

const current = computed(() => ANALYTICS_DATA.ranges[range.value]);

const activityFeed = [
  {
    title: 'Production rollout #482 completed',
    description: 'core-api deployed to ap-southeast-3 with zero dropped requests.',
    time: '4m ago',
    tone: 'success' as const,
    badge: 'Deploy'
  },
  {
    title: 'New Enterprise workspace provisioned',
    description: 'PT Nusantara Digital activated 25 seats on Annual Enterprise plan.',
    time: '32m ago',
    tone: 'primary' as const,
    badge: 'Revenue'
  },
  {
    title: 'Webhook latency spike auto-mitigated',
    description: 'Queue concurrency scaled from 8 to 16 workers across Jakarta edge.',
    time: '1h ago',
    tone: 'warning' as const,
    badge: 'Auto-scale'
  },
  {
    title: 'PostgreSQL RLS audit snapshot verified',
    description: 'Zero cross-tenant policy drift detected across 142 active tables.',
    time: '3h ago',
    tone: 'info' as const,
    badge: 'Security'
  }
];

const exportReport = () => {
  exportToCsv(`vexa-telemetry-${range.value.toLowerCase()}.csv`, current.value.series);
  toast.success(`Exported ${range.value} telemetry report`);
};

const velocityOption = computed<EChartsCoreOption>(() => {
  const { primary, muted, grid, card, text, success } = getChartPalette(theme.mode, theme.preset);

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: card,
      borderColor: grid,
      textStyle: { color: text, fontSize: 12 }
    },
    legend: { top: 0, right: 32, textStyle: { color: muted, fontSize: 11 } },
    toolbox: { right: 0, feature: { saveAsImage: { title: 'PNG' } }, iconStyle: { borderColor: muted } },
    grid: { left: 8, right: 12, top: 34, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category',
      data: current.value.series.map((s) => s.label),
      axisLine: { lineStyle: { color: grid } },
      axisLabel: { color: muted, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: muted, fontSize: 11 }
    },
    series: [
      {
        name: 'Visits',
        type: 'bar',
        barMaxWidth: 22,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: primary },
              { offset: 1, color: 'rgba(139, 92, 246, 0.35)' }
            ]
          },
          borderRadius: [6, 6, 0, 0]
        },
        data: current.value.series.map((s) => s.visits)
      },
      {
        name: 'Conversions',
        type: 'line',
        smooth: true,
        symbolSize: 7,
        lineStyle: { width: 2.5, color: success, shadowBlur: 10, shadowColor: 'rgba(52, 211, 153, 0.45)' },
        itemStyle: { color: success },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(52, 211, 153, 0.22)' },
              { offset: 1, color: 'rgba(52, 211, 153, 0)' }
            ]
          }
        },
        data: current.value.series.map((s) => s.conversions)
      }
    ]
  };
});
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader title="Overview" subtitle="Revenue, traffic sources, and workspace performance.">
      <template #actions>
        <VSegmented
          :model-value="range"
          :options="['7D', '30D', '90D']"
          @update:model-value="range = $event as RangeKey"
        />
        <VButton variant="ghost" size="sm" @click="startDashboardTour()"> Tour </VButton>
        <VButton variant="secondary" size="sm" @click="exportReport">
          <Download :size="13" /> Export CSV
        </VButton>
      </template>
    </VPageHeader>

    <!-- Dismissible Workspace Onboarding Checklist -->
    <VCard
      v-if="!onboardingDismissed"
      title="Workspace Setup Checklist"
      subtitle="Finish these 4 steps to launch your production tenant"
      class="vexa-no-print"
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <VBadge variant="primary">{{ onboardingPct }}% complete</VBadge>
          <button
            type="button"
            class="cursor-pointer rounded p-1 transition hover:opacity-75"
            style="color: var(--text-muted)"
            aria-label="Dismiss checklist"
            @click="dismissOnboarding"
          >
            <X :size="14" />
          </button>
        </div>
      </template>
      <div class="space-y-3.5">
        <VProgress :value="onboardingPct" size="sm" />
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="task in onboardingTasks"
            :key="task.id"
            class="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
            style="border-color: var(--border-color); background-color: var(--bg-subtle)"
          >
            <button
              type="button"
              class="flex min-w-0 cursor-pointer items-center gap-2 text-left"
              @click="task.done = !task.done"
            >
              <CheckCircle2 v-if="task.done" :size="15" class="shrink-0" style="color: var(--success)" />
              <Circle v-else :size="15" class="shrink-0" style="color: var(--text-muted)" />
              <span class="truncate font-medium" :class="task.done ? 'line-through opacity-65' : ''">
                {{ task.label }}
              </span>
            </button>
            <router-link
              :to="task.to"
              class="shrink-0 text-[11px] font-semibold"
              style="color: var(--primary)"
            >
              Open →
            </router-link>
          </div>
        </div>
      </div>
    </VCard>

    <!-- 4-Column Bento KPI Strip -->
    <div class="vexa-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="(kpi, kIdx) in current.kpis"
        :key="kpi.label"
        :class="kIdx === 0 ? 'vexa-card-hero' : 'vexa-card-interactive'"
        class="flex flex-col justify-between gap-3 p-5"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-md"
              :style="
                kIdx === 0
                  ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }
                  : { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
              "
            >
              <component :is="kpiIcons[kIdx]" :size="14" />
            </span>
            <span class="text-xs font-medium" style="color: var(--text-secondary)">{{ kpi.label }}</span>
          </div>
          <VBadge :variant="kpi.positive ? 'success' : 'danger'">{{ kpi.delta }}</VBadge>
        </div>
        <div class="flex items-end justify-between gap-3">
          <div>
            <p class="font-mono-num text-2xl font-bold tracking-[-0.03em]">{{ kpi.value }}</p>
            <p class="mt-1 text-[11px]" style="color: var(--text-muted)">{{ kpi.sub }}</p>
          </div>
          <svg viewBox="0 0 112 30" class="h-9 w-24 shrink-0 overflow-visible">
            <defs>
              <linearGradient :id="`spark-vue-${kIdx}`" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32" />
                <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path :d="`${kpi.spark} L108 30 L0 30 Z`" :fill="`url(#spark-vue-${kIdx})`" />
            <path
              :d="kpi.spark"
              fill="none"
              stroke="var(--primary)"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>

    <!-- Main Chart + Channel Attribution -->
    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div class="vexa-card p-5 xl:col-span-8">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold">Traffic &amp; Conversion Velocity</h2>
            <p class="text-xs" style="color: var(--text-muted)">
              Interactive ECharts bar + trend line ({{ range }})
            </p>
          </div>
          <router-link to="/ui/charts" class="text-xs font-medium" style="color: var(--primary)">
            Explore all charts →
          </router-link>
        </div>
        <VEChart :option="velocityOption" height="240px" exportable export-name="vexa-traffic-velocity" />
      </div>

      <!-- Channel Attribution -->
      <div class="vexa-card flex flex-col justify-between p-5 xl:col-span-4">
        <div>
          <h2 class="text-sm font-semibold">Acquisition Channels</h2>
          <p class="mb-5 text-xs" style="color: var(--text-muted)">Share of qualified signups</p>
          <div class="space-y-4">
            <div v-for="ch in ANALYTICS_DATA.channels" :key="ch.name" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium">{{ ch.name }}</span>
                <span class="font-mono-num" style="color: var(--text-secondary)"
                  >{{ ch.value }}
                  <span class="text-[11px]" style="color: var(--success)">({{ ch.delta }})</span></span
                >
              </div>
              <VProgress :value="ch.share" size="sm" />
            </div>
          </div>
        </div>
        <div
          class="mt-6 flex items-center justify-between border-t pt-4 text-xs"
          style="border-color: var(--border-color); color: var(--text-muted)"
        >
          <span>Total attributed</span>
          <span class="font-mono-num font-semibold" style="color: var(--text-primary)">43,840 sessions</span>
        </div>
      </div>
    </div>

    <!-- Bottom Grid: Regions + Service Deployments -->
    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div class="vexa-card p-5 xl:col-span-4">
        <h2 class="text-sm font-semibold">Regional Revenue</h2>
        <p class="mb-4 text-xs" style="color: var(--text-muted)">Top markets by net billing</p>
        <div class="divide-y" style="border-color: var(--border-color)">
          <div
            v-for="r in ANALYTICS_DATA.regions"
            :key="r.code"
            class="flex items-center justify-between py-3"
          >
            <div class="flex items-center gap-3">
              <span
                class="flex h-7 w-7 items-center justify-center rounded-md border font-mono text-[11px] font-semibold"
                style="border-color: var(--border-color); background: var(--bg-subtle)"
              >
                {{ r.code }}
              </span>
              <div>
                <p class="text-xs font-semibold">{{ r.country }}</p>
                <p class="text-[11px]" style="color: var(--text-muted)">{{ r.share }} of total</p>
              </div>
            </div>
            <div class="text-right">
              <p class="font-mono-num text-xs font-semibold">{{ r.volume }}</p>
              <span
                class="inline-flex items-center font-mono text-[10px]"
                :style="{ color: r.positive ? 'var(--success)' : 'var(--danger)' }"
              >
                <ArrowUpRight v-if="r.positive" :size="11" />
                <ArrowDownRight v-else :size="11" />
                {{ r.delta }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="vexa-card overflow-x-auto p-5 xl:col-span-8">
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="text-sm font-semibold">Service Deployments</h2>
            <p class="text-xs" style="color: var(--text-muted)">Latest production &amp; staging rollouts</p>
          </div>
          <VBadge variant="neutral">Recent</VBadge>
        </div>
        <table class="w-full text-left text-xs">
          <thead>
            <tr
              class="border-b text-[10px] tracking-wider uppercase"
              style="border-color: var(--border-color); color: var(--text-muted)"
            >
              <th class="pb-2.5 font-semibold">ID</th>
              <th class="pb-2.5 font-semibold">Service</th>
              <th class="pb-2.5 font-semibold">Owner</th>
              <th class="pb-2.5 font-semibold">Latency</th>
              <th class="pb-2.5 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            <tr v-for="d in ANALYTICS_DATA.deployments" :key="d.id">
              <td class="py-3 font-mono font-medium" style="color: var(--text-muted)">{{ d.id }}</td>
              <td class="py-3">
                <p class="font-mono font-semibold">{{ d.service }}</p>
                <p class="text-[11px]" style="color: var(--text-muted)">{{ d.env }}</p>
              </td>
              <td class="py-3">{{ d.owner }}</td>
              <td class="font-mono-num py-3">{{ d.latency }}</td>
              <td class="py-3 text-right">
                <VBadge
                  :variant="
                    d.status === 'Healthy' ? 'success' : d.status === 'Deploying' ? 'info' : 'warning'
                  "
                >
                  {{ d.status }}
                </VBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Live Workspace Activity Stream -->
    <VCard
      title="Live Activity & Operational Stream"
      subtitle="Recent deployments, billing events, and security checks across your organization"
    >
      <template #actions>
        <router-link to="/system/audit-logs" class="text-xs font-medium" style="color: var(--primary)">
          View full audit log →
        </router-link>
      </template>
      <VTimeline :items="activityFeed" />
    </VCard>
  </div>
</template>
