<script lang="ts">
let echartsPromise: Promise<typeof import('echarts/core')> | null = null;

function loadECharts() {
  if (!echartsPromise) {
    echartsPromise = import('@/utils/echarts').then((m) => m.echarts);
  }
  return echartsPromise;
}
</script>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { Download } from '@lucide/vue';
import { getChartPalette } from '@/utils/theme';

const props = withDefaults(
  defineProps<{
    option: EChartsCoreOption;
    height?: string;
    exportable?: boolean;
    exportName?: string;
  }>(),
  { height: '300px', exportable: false, exportName: 'vexa-chart' }
);

const el = ref<HTMLDivElement | null>(null);
const ready = ref(false);
let chart: ECharts | null = null;
let ro: ResizeObserver | null = null;
let mo: MutationObserver | null = null;
let disposed = false;

const getThemeAwareOption = (): EChartsCoreOption => {
  const styles = typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null;
  const fallback = getChartPalette(
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    'indigo'
  );
  const textColor = styles?.getPropertyValue('--text-secondary').trim() || fallback.muted;
  const cardBg = styles?.getPropertyValue('--bg-card').trim() || fallback.card;
  const borderColor = styles?.getPropertyValue('--border-color').trim() || fallback.grid;
  const primaryText = styles?.getPropertyValue('--text-primary').trim() || fallback.text;

  const opt = props.option as Record<string, unknown>;
  return {
    textStyle: { color: textColor },
    ...opt,
    tooltip:
      opt.tooltip && typeof opt.tooltip === 'object'
        ? {
            backgroundColor: cardBg,
            borderColor,
            textStyle: { color: primaryText, fontSize: 12 },
            ...(opt.tooltip as Record<string, unknown>)
          }
        : opt.tooltip
  };
};

const renderChart = () => {
  if (!chart) return;
  chart.setOption(getThemeAwareOption(), { notMerge: true });
};

const exportPng = () => {
  if (!chart) return;
  const fallback = getChartPalette(
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    'indigo'
  );
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim() || fallback.card;
  const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: bg });
  const a = document.createElement('a');
  a.href = url;
  a.download = `${props.exportName}.png`;
  a.click();
};

watch(() => props.option, renderChart, { deep: true });

onMounted(async () => {
  if (!el.value) return;
  const echarts = await loadECharts();
  if (disposed || !el.value) return;
  chart = echarts.init(el.value, undefined, { renderer: 'canvas' });
  renderChart();
  ready.value = true;
  ro = new ResizeObserver(() => chart?.resize());
  ro.observe(el.value);

  mo = new MutationObserver(() => renderChart());
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-preset', 'class']
  });
});

onUnmounted(() => {
  disposed = true;
  ro?.disconnect();
  mo?.disconnect();
  chart?.dispose();
  chart = null;
});
</script>

<template>
  <div class="relative w-full">
    <button
      v-if="exportable && ready"
      type="button"
      class="vexa-no-print absolute top-0 right-0 z-10 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition hover:opacity-80"
      style="
        background-color: var(--bg-card);
        border-color: var(--border-color);
        color: var(--text-secondary);
      "
      title="Download chart as PNG"
      @click="exportPng"
    >
      <Download :size="11" /> PNG
    </button>
    <div v-if="!ready" class="vexa-skeleton absolute inset-0 rounded-xl" />
    <div ref="el" class="w-full" :style="{ height }" />
  </div>
</template>
