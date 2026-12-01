<script setup lang="ts">
import { computed } from 'vue';
import type { EChartsCoreOption } from 'echarts/core';
import { getChartPalette } from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import VEChart from '@/components/ui/widgets/VEChart.vue';
import VBadge from '@/components/ui/primitives/VBadge.vue';

const { theme } = useTheme();
const palette = computed(() => getChartPalette(theme.mode, theme.preset));

const areaOption = computed<EChartsCoreOption>(() => {
  const c = palette.value;
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: c.card,
      borderColor: c.grid,
      textStyle: { color: c.text, fontSize: 12 }
    },
    legend: { top: 0, right: 32, textStyle: { color: c.muted, fontSize: 11 } },
    toolbox: { right: 0, feature: { saveAsImage: { title: 'PNG' } }, iconStyle: { borderColor: c.muted } },
    grid: { left: 10, right: 16, top: 36, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      axisLine: { lineStyle: { color: c.grid } },
      axisLabel: { color: c.muted, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: c.grid, type: 'dashed' } },
      axisLabel: { color: c.muted, fontSize: 11, formatter: '${value}k' }
    },
    series: [
      {
        name: 'MRR',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 2.5, color: c.primary },
        itemStyle: { color: c.primary },
        areaStyle: { opacity: 0.16, color: c.primary },
        data: [32, 41, 39, 54, 62, 58, 71, 79, 86, 94, 112]
      },
      {
        name: 'Expansion',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 2, color: palette.value.success },
        itemStyle: { color: palette.value.success },
        areaStyle: { opacity: 0.12, color: palette.value.success },
        data: [12, 16, 18, 22, 27, 25, 31, 36, 40, 44, 52]
      }
    ]
  };
});

const barOption = computed<EChartsCoreOption>(() => {
  const c = palette.value;
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: c.card,
      borderColor: c.grid,
      textStyle: { color: c.text, fontSize: 12 }
    },
    legend: { top: 0, right: 0, textStyle: { color: c.muted, fontSize: 11 } },
    grid: { left: 10, right: 12, top: 36, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['Q1', 'Q2', 'Q3', 'Q4'],
      axisLine: { lineStyle: { color: c.grid } },
      axisLabel: { color: c.muted, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: c.grid, type: 'dashed' } },
      axisLabel: { color: c.muted, fontSize: 11 }
    },
    series: [
      {
        name: 'Net Sales',
        type: 'bar',
        barMaxWidth: 26,
        itemStyle: { color: c.primary, borderRadius: [4, 4, 0, 0] },
        data: [240, 312, 368, 445]
      },
      {
        name: 'Refunds',
        type: 'bar',
        barMaxWidth: 26,
        itemStyle: { color: palette.value.danger, borderRadius: [4, 4, 0, 0] },
        data: [24, 19, 22, 16]
      }
    ]
  };
});

const donutOption = computed<EChartsCoreOption>(() => {
  const c = palette.value;
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: c.card,
      borderColor: c.grid,
      textStyle: { color: c.text, fontSize: 12 }
    },
    legend: { bottom: 0, textStyle: { color: c.muted, fontSize: 11 } },
    series: [
      {
        name: 'Traffic',
        type: 'pie',
        radius: ['52%', '76%'],
        center: ['50%', '44%'],
        itemStyle: { borderRadius: 6, borderColor: c.card, borderWidth: 2 },
        label: { show: false },
        data: [
          { value: 42, name: 'Organic', itemStyle: { color: c.primary } },
          { value: 29, name: 'Direct', itemStyle: { color: palette.value.success } },
          { value: 18, name: 'Referral', itemStyle: { color: palette.value.info } },
          { value: 11, name: 'Partners', itemStyle: { color: palette.value.warning } }
        ]
      }
    ]
  };
});

const radarOption = computed<EChartsCoreOption>(() => {
  const c = palette.value;
  return {
    tooltip: { backgroundColor: c.card, borderColor: c.grid, textStyle: { color: c.text, fontSize: 12 } },
    legend: { bottom: 0, textStyle: { color: c.muted, fontSize: 11 } },
    radar: {
      radius: '62%',
      center: ['50%', '45%'],
      axisName: { color: c.muted, fontSize: 11 },
      splitLine: { lineStyle: { color: c.grid } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: c.grid } },
      indicator: [
        { name: 'Speed', max: 100 },
        { name: 'Uptime', max: 100 },
        { name: 'Security', max: 100 },
        { name: 'DX', max: 100 },
        { name: 'Scale', max: 100 }
      ]
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [96, 99, 94, 92, 90],
            name: 'Vexa v2',
            lineStyle: { color: c.primary },
            itemStyle: { color: c.primary },
            areaStyle: { opacity: 0.16, color: c.primary }
          },
          {
            value: [74, 92, 82, 70, 78],
            name: 'Baseline',
            lineStyle: { color: palette.value.muted },
            itemStyle: { color: palette.value.muted },
            areaStyle: { opacity: 0.1, color: palette.value.muted }
          }
        ]
      }
    ]
  };
});

const heatmapData = [
  [0, 0, 5],
  [1, 0, 8],
  [2, 0, 4],
  [3, 0, 9],
  [4, 0, 11],
  [5, 0, 3],
  [6, 0, 2],
  [0, 1, 7],
  [1, 1, 12],
  [2, 1, 10],
  [3, 1, 14],
  [4, 1, 15],
  [5, 1, 6],
  [6, 1, 4],
  [0, 2, 3],
  [1, 2, 9],
  [2, 2, 13],
  [3, 2, 11],
  [4, 2, 16],
  [5, 2, 8],
  [6, 2, 5]
];

const heatmapOption = computed<EChartsCoreOption>(() => {
  const c = palette.value;
  return {
    tooltip: {
      position: 'top',
      backgroundColor: c.card,
      borderColor: c.grid,
      textStyle: { color: c.text, fontSize: 12 }
    },
    grid: { left: 10, right: 16, top: 16, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisLabel: { color: c.muted, fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'category',
      data: ['Morning', 'Afternoon', 'Evening'],
      axisLabel: { color: c.muted, fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false }
    },
    visualMap: { min: 0, max: 16, show: false, inRange: { color: [c.grid, c.primary] } },
    series: [
      {
        name: 'Deployments',
        type: 'heatmap',
        data: heatmapData,
        label: { show: true, fontSize: 10, color: c.text },
        itemStyle: { borderRadius: 4, borderColor: c.card, borderWidth: 3 }
      }
    ]
  };
});
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold tracking-tight">Charts (Apache ECharts)</h1>
        <p class="mt-0.5 text-xs" style="color: var(--text-muted)">
          Responsive, theme-aware visualizations synced automatically with Light/Dark mode &amp; accent
          presets.
        </p>
      </div>
      <VBadge variant="primary">Apache ECharts</VBadge>
    </div>

    <!-- Full-width Area Spline -->
    <div class="vexa-card p-5">
      <div class="mb-3">
        <h2 class="text-sm font-semibold">MRR &amp; Expansion Growth</h2>
        <p class="text-xs" style="color: var(--text-muted)">
          Smooth multi-series area chart with hover tooltip &amp; PNG export
        </p>
      </div>
      <VEChart :option="areaOption" height="310px" />
    </div>

    <!-- 3-Column Row: Bar + Donut + Radar -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div class="vexa-card p-5">
        <h2 class="text-sm font-semibold">Quarterly Net Sales</h2>
        <p class="mb-3 text-xs" style="color: var(--text-muted)">Grouped bar comparison</p>
        <VEChart :option="barOption" height="260px" />
      </div>

      <div class="vexa-card p-5">
        <h2 class="text-sm font-semibold">Acquisition Share</h2>
        <p class="mb-3 text-xs" style="color: var(--text-muted)">Interactive donut breakdown</p>
        <VEChart :option="donutOption" height="260px" />
      </div>

      <div class="vexa-card p-5">
        <h2 class="text-sm font-semibold">Platform Benchmark</h2>
        <p class="mb-3 text-xs" style="color: var(--text-muted)">Multi-axis radar comparison</p>
        <VEChart :option="radarOption" height="260px" />
      </div>
    </div>

    <!-- Activity Heatmap -->
    <div class="vexa-card p-5">
      <div class="mb-3">
        <h2 class="text-sm font-semibold">Deployment Activity Heatmap</h2>
        <p class="text-xs" style="color: var(--text-muted)">Release density by day and time window</p>
      </div>
      <VEChart :option="heatmapOption" height="220px" />
    </div>
  </div>
</template>
