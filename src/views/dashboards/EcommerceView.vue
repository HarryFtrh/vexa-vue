<script setup lang="ts">
import { computed, ref } from 'vue';
import type { EChartsCoreOption } from 'echarts/core';
import { ECOMMERCE_DATA } from '@vexa/mock-data';
import { getChartPalette } from '@vexa/tokens';
import { useTheme } from '@/composables/useTheme';
import VBadge from '@/components/ui/primitives/VBadge.vue';
import VCard from '@/components/ui/primitives/VCard.vue';
import VEChart from '@/components/ui/widgets/VEChart.vue';
import VPageHeader from '@/components/ui/navigation/VPageHeader.vue';
import VSegmented from '@/components/ui/navigation/VSegmented.vue';
import VStatCard from '@/components/ui/widgets/VStatCard.vue';
import { ShoppingBag, DollarSign, PackageCheck, Repeat } from '@lucide/vue';

const { theme } = useTheme();
const kpiIcons = [DollarSign, ShoppingBag, PackageCheck, Repeat];

type OrderFilter = 'All' | 'Delivered' | 'Shipped' | 'Processing';
const orderFilter = ref<OrderFilter>('All');
const orderFilters: OrderFilter[] = ['All', 'Delivered', 'Shipped', 'Processing'];

const filteredOrders = computed(() =>
  orderFilter.value === 'All'
    ? ECOMMERCE_DATA.recentOrders
    : ECOMMERCE_DATA.recentOrders.filter((o) => o.status === orderFilter.value)
);

const volumeOption = computed<EChartsCoreOption>(() => {
  const { primary, muted, grid, card, text } = getChartPalette(theme.mode, theme.preset);
  const report = ECOMMERCE_DATA.revenueReport;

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
      data: report.map((r) => r.month),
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
        name: 'Net Volume',
        type: 'bar',
        barMaxWidth: 18,
        itemStyle: { color: primary, borderRadius: [5, 5, 2, 2] },
        data: report.map((r) => r.net)
      },
      {
        name: 'Refunds',
        type: 'bar',
        barMaxWidth: 14,
        itemStyle: { color: 'rgba(239, 68, 68, 0.78)', borderRadius: [5, 5, 2, 2] },
        data: report.map((r) => r.refunds)
      },
      {
        name: 'Net Margin',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2, color: '#10b981' },
        itemStyle: { color: '#10b981' },
        data: report.map((r) => Math.max(0, r.net - r.refunds))
      }
    ]
  };
});
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Commerce Operations"
      subtitle="Order volume, net settlements, SKU inventory, and fulfillment ledger."
    >
      <template #actions>
        <router-link to="/apps/invoice" class="vexa-btn-primary rounded-md px-3.5 py-2 text-xs font-semibold">
          View Invoices
        </router-link>
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VStatCard
        v-for="(s, idx) in ECOMMERCE_DATA.stats"
        :key="s.label"
        :label="s.label"
        :value="s.value"
        :delta="s.delta"
        :hero="idx === 0"
      >
        <template #icon><component :is="kpiIcons[idx % kpiIcons.length]" :size="14" /></template>
      </VStatCard>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <VCard
        class="xl:col-span-8"
        title="Net Volume vs Refunds"
        subtitle="Interactive ECharts monthly settlement & net margin ($k)"
      >
        <template #actions>
          <div class="flex items-center gap-3 text-[11px]" style="color: var(--text-muted)">
            <span class="flex items-center gap-1.5"
              ><span class="h-2 w-2 rounded-sm" style="background: var(--primary)" /> Net</span
            >
            <span class="flex items-center gap-1.5"
              ><span class="h-2 w-2 rounded-sm" style="background: var(--danger)" /> Refunds</span
            >
            <span class="flex items-center gap-1.5"
              ><span class="h-2 w-2 rounded-full" style="background: var(--success)" /> Margin</span
            >
          </div>
        </template>
        <VEChart :option="volumeOption" height="240px" />
      </VCard>

      <VCard class="xl:col-span-4" title="Top Performing SKUs" subtitle="Inventory & unit velocity">
        <template #actions>
          <VBadge variant="neutral">Top {{ ECOMMERCE_DATA.topProducts.length }}</VBadge>
        </template>
        <div class="divide-y" style="border-color: var(--border-color)">
          <div
            v-for="(p, idx) in ECOMMERCE_DATA.topProducts"
            :key="p.sku"
            class="vexa-table-row -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold"
                :style="
                  idx === 0
                    ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
                    : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }
                "
              >
                0{{ idx + 1 }}
              </span>
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold">{{ p.name }}</p>
                <p class="font-mono text-[10px]" style="color: var(--text-muted)">
                  {{ p.sku }} · {{ p.stock }}
                </p>
              </div>
            </div>
            <div class="shrink-0 text-right">
              <p class="font-mono-num text-xs font-semibold">{{ p.price }}</p>
              <p class="text-[10px]" style="color: var(--text-muted)">{{ p.sales }}</p>
            </div>
          </div>
        </div>
      </VCard>
    </div>

    <VCard class="overflow-x-auto" title="Recent Orders">
      <template #actions>
        <VBadge variant="neutral">{{ filteredOrders.length }}</VBadge>
        <VSegmented v-model="orderFilter" :options="orderFilters" />
      </template>
      <table class="w-full text-left text-xs">
        <thead>
          <tr
            class="border-b text-[10px] tracking-wider uppercase"
            style="border-color: var(--border-color); color: var(--text-muted)"
          >
            <th class="pb-2.5 pl-2">Order</th>
            <th class="pb-2.5">Customer</th>
            <th class="pb-2.5">Item</th>
            <th class="pb-2.5">Date</th>
            <th class="pb-2.5">Total</th>
            <th class="pr-2 pb-2.5 text-right">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y" style="border-color: var(--border-color)">
          <tr v-for="o in filteredOrders" :key="o.id" class="vexa-table-row">
            <td class="py-3 pl-2 font-mono font-semibold" style="color: var(--primary)">{{ o.id }}</td>
            <td class="py-3 font-medium">{{ o.customer }}</td>
            <td class="py-3">{{ o.product }}</td>
            <td class="py-3" style="color: var(--text-secondary)">{{ o.date }}</td>
            <td class="font-mono-num py-3 font-semibold">{{ o.amount }}</td>
            <td class="py-3 pr-2 text-right">
              <VBadge
                :variant="
                  o.status === 'Delivered'
                    ? 'success'
                    : o.status === 'Shipped'
                      ? 'info'
                      : o.status === 'Processing'
                        ? 'warning'
                        : 'danger'
                "
              >
                {{ o.status }}
              </VBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </VCard>
  </div>
</template>
