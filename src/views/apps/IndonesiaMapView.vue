<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { EChartsCoreOption } from 'echarts/core';
import {
  PROVINCE_COORDS,
  fetchProvinces,
  fetchRegencies,
  fetchDistricts,
  fetchVillages,
  formatWilayahName,
  geocodeWilayah,
  type WilayahItem
} from '@/data';
import { getChartPalette } from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import {
  VBadge,
  VButton,
  VCard,
  VCopyButton,
  VEChart,
  VPageHeader,
  VSearchInput,
  VSegmented,
  VStatCard
} from '@/components/ui';
import IndonesiaMapCanvas from '@/components/map/IndonesiaMapCanvas.vue';
import { RotateCcw, MapPin, Loader2, Globe, Building2, Layers, Compass } from '@lucide/vue';

const { theme } = useTheme();

const TOP_PROVINCES = [
  { id: '31', name: 'DKI Jakarta', volume: 412, outlets: 318 },
  { id: '32', name: 'Jawa Barat', volume: 348, outlets: 264 },
  { id: '35', name: 'Jawa Timur', volume: 296, outlets: 215 },
  { id: '33', name: 'Jawa Tengah', volume: 244, outlets: 178 },
  { id: '36', name: 'Banten', volume: 186, outlets: 112 },
  { id: '51', name: 'Bali', volume: 162, outlets: 84 },
  { id: '12', name: 'Sumatera Utara', volume: 145, outlets: 68 },
  { id: '73', name: 'Sulawesi Selatan', volume: 118, outlets: 45 }
];

const provinces = ref<WilayahItem[]>([]);
const regencies = ref<WilayahItem[]>([]);
const districts = ref<WilayahItem[]>([]);
const villages = ref<WilayahItem[]>([]);

const selectedProv = ref<WilayahItem | null>(null);
const selectedReg = ref<WilayahItem | null>(null);
const selectedDist = ref<WilayahItem | null>(null);
const selectedVill = ref<WilayahItem | null>(null);

const dataSource = ref<'live' | 'fallback'>('live');
const loadingLevel = ref<string | null>(null);
const searchTerm = ref('');
const coords = ref<[number, number]>([-2.5489, 118.0149]);
const mapZoom = ref(5);
const markerTitle = ref('');
const markerCode = ref('');
const chartMetric = ref<'volume' | 'outlets'>('volume');

const activeList = computed(() => {
  const q = searchTerm.value.trim().toLowerCase();
  const base = selectedDist.value
    ? villages.value
    : selectedReg.value
      ? districts.value
      : selectedProv.value
        ? regencies.value
        : provinces.value;
  return q ? base.filter((i) => i.name.toLowerCase().includes(q) || i.id.includes(q)) : base;
});

const activeLevelLabel = computed(() => {
  if (selectedDist.value) return 'Kelurahan / Desa';
  if (selectedReg.value) return 'Kecamatan';
  if (selectedProv.value) return 'Kabupaten / Kota';
  return 'Provinsi';
});

const selectedCode = computed(
  () =>
    selectedVill.value?.id ??
    selectedDist.value?.id ??
    selectedReg.value?.id ??
    selectedProv.value?.id ??
    'ID'
);

const fullPath = computed(
  () =>
    [selectedProv.value, selectedReg.value, selectedDist.value, selectedVill.value]
      .filter(Boolean)
      .map((x) => formatWilayahName(x!.name))
      .join(' / ') || 'Seluruh Indonesia'
);

const focusMap = (pos: [number, number], zoom: number, title: string, code: string) => {
  coords.value = pos;
  mapZoom.value = zoom;
  markerTitle.value = title;
  markerCode.value = code;
};

const selectProvince = async (prov: WilayahItem) => {
  selectedProv.value = prov;
  selectedReg.value = null;
  selectedDist.value = null;
  selectedVill.value = null;
  regencies.value = [];
  districts.value = [];
  villages.value = [];
  searchTerm.value = '';

  focusMap(PROVINCE_COORDS[prov.id] ?? [-2.5489, 118.0149], 8, formatWilayahName(prov.name), prov.id);

  loadingLevel.value = 'regencies';
  const res = await fetchRegencies(prov.id);
  regencies.value = res.items;
  dataSource.value = res.source;
  loadingLevel.value = null;
};

const selectProvinceById = (id: string) => {
  const found = provinces.value.find((p) => p.id === id);
  const top = TOP_PROVINCES.find((p) => p.id === id);
  if (found) selectProvince(found);
  else if (top) selectProvince({ id: top.id, name: top.name.toUpperCase() });
};

const selectRegency = async (reg: WilayahItem) => {
  selectedReg.value = reg;
  selectedDist.value = null;
  selectedVill.value = null;
  districts.value = [];
  villages.value = [];
  searchTerm.value = '';

  loadingLevel.value = 'districts';
  const [res, pos] = await Promise.all([
    fetchDistricts(reg.id),
    geocodeWilayah(`${reg.name}, ${selectedProv.value?.name ?? ''}, Indonesia`, coords.value)
  ]);
  districts.value = res.items;
  dataSource.value = res.source;
  loadingLevel.value = null;
  focusMap(pos, 11, formatWilayahName(reg.name), reg.id);
};

const selectDistrict = async (dist: WilayahItem) => {
  selectedDist.value = dist;
  selectedVill.value = null;
  villages.value = [];
  searchTerm.value = '';

  loadingLevel.value = 'villages';
  const [res, pos] = await Promise.all([
    fetchVillages(dist.id),
    geocodeWilayah(`${dist.name}, ${selectedReg.value?.name ?? ''}, Indonesia`, coords.value)
  ]);
  villages.value = res.items;
  dataSource.value = res.source;
  loadingLevel.value = null;
  focusMap(pos, 13, formatWilayahName(dist.name), dist.id);
};

const selectVillage = async (vill: WilayahItem) => {
  selectedVill.value = vill;
  const pos = await geocodeWilayah(
    `${vill.name}, ${selectedDist.value?.name ?? ''}, ${selectedReg.value?.name ?? ''}, Indonesia`,
    coords.value
  );
  focusMap(pos, 15, formatWilayahName(vill.name), vill.id);
};

const handleListClick = (item: WilayahItem) => {
  if (selectedDist.value) selectVillage(item);
  else if (selectedReg.value) selectDistrict(item);
  else if (selectedProv.value) selectRegency(item);
  else selectProvince(item);
};

const resetSelection = () => {
  selectedProv.value = null;
  selectedReg.value = null;
  selectedDist.value = null;
  selectedVill.value = null;
  regencies.value = [];
  districts.value = [];
  villages.value = [];
  searchTerm.value = '';
  focusMap([-2.5489, 118.0149], 5, '', '');
};

const provinceChartOption = computed<EChartsCoreOption>(() => {
  const { primary, muted, grid, card, text } = getChartPalette(theme.mode, theme.preset);
  const isVol = chartMetric.value === 'volume';
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: card,
      borderColor: grid,
      textStyle: { color: text, fontSize: 12 }
    },
    grid: { top: 8, right: 48, bottom: 18, left: 108 },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: muted, fontSize: 11, formatter: isVol ? '{value}k' : '{value}' }
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: TOP_PROVINCES.map((p) => p.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: text, fontSize: 11, fontWeight: 500 }
    },
    series: [
      {
        name: isVol ? 'Transaksi (k)' : 'Cabang Aktif',
        type: 'bar',
        barMaxWidth: 16,
        label: {
          show: true,
          position: 'right',
          color: muted,
          fontSize: 11,
          fontFamily: 'JetBrains Mono, monospace',
          formatter: isVol ? '{c}k' : '{c}'
        },
        data: TOP_PROVINCES.map((p) => ({
          value: isVol ? p.volume : p.outlets,
          itemStyle: {
            color:
              selectedProv.value?.id === p.id || (!selectedProv.value && p.id === '31')
                ? primary
                : `${primary}55`,
            borderRadius: [0, 6, 6, 0]
          }
        }))
      }
    ]
  };
});

const regionDonutOption = computed<EChartsCoreOption>(() => {
  const { primary, muted, grid, card, text, success, info, warning, violet, pink } = getChartPalette(
    theme.mode,
    theme.preset
  );
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: card,
      borderColor: grid,
      textStyle: { color: text, fontSize: 12 },
      formatter: '{b}: {c}%'
    },
    title: {
      text: '1,284',
      subtext: 'Outlets',
      left: 'center',
      top: '34%',
      textStyle: { color: text, fontSize: 20, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' },
      subtextStyle: { color: muted, fontSize: 11 }
    },
    legend: { bottom: 0, textStyle: { color: muted, fontSize: 11 }, itemWidth: 10, itemHeight: 10 },
    series: [
      {
        name: 'Sebaran Wilayah',
        type: 'pie',
        radius: ['56%', '76%'],
        center: ['50%', '43%'],
        itemStyle: { borderRadius: 6, borderColor: card, borderWidth: 2 },
        label: { show: false },
        data: [
          { value: 58, name: 'Jawa', itemStyle: { color: primary } },
          { value: 18, name: 'Sumatera', itemStyle: { color: success } },
          { value: 9, name: 'Kalimantan', itemStyle: { color: info } },
          { value: 8, name: 'Sulawesi', itemStyle: { color: warning } },
          { value: 5, name: 'Bali & Nusra', itemStyle: { color: violet } },
          { value: 2, name: 'Papua & Maluku', itemStyle: { color: pink } }
        ]
      }
    ]
  };
});

onMounted(async () => {
  loadingLevel.value = 'provinces';
  const res = await fetchProvinces();
  provinces.value = res.items;
  dataSource.value = res.source;
  loadingLevel.value = null;
});
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="Peta Wilayah Indonesia"
      subtitle="Eksplorasi hierarki 4 level: Provinsi → Kabupaten/Kota → Kecamatan → Kelurahan/Desa"
    >
      <template #actions>
        <VBadge :variant="dataSource === 'live' ? 'success' : 'warning'">
          {{ dataSource === 'live' ? 'API Wilayah Live' : 'Offline Fallback' }}
        </VBadge>
        <VButton variant="secondary" @click="resetSelection">
          <RotateCcw :size="13" /> Reset Indonesia
        </VButton>
      </template>
    </VPageHeader>

    <!-- Bento Regional KPI Strip -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VStatCard label="Total Provinsi" :value="provinces.length || 38" hero>
        <template #icon><Globe :size="15" :stroke-width="1.75" /></template>
      </VStatCard>
      <VStatCard label="Active Outlets" value="1,284" tone="success">
        <template #icon><Building2 :size="15" :stroke-width="1.75" /></template>
      </VStatCard>
      <VStatCard :label="activeLevelLabel" :value="activeList.length" tone="info">
        <template #icon><Layers :size="15" :stroke-width="1.75" /></template>
      </VStatCard>
      <VStatCard label="Kode BPS / Kemendagri" :value="selectedCode" tone="warning">
        <template #icon><Compass :size="15" :stroke-width="1.75" /></template>
      </VStatCard>
    </div>

    <!-- Main Split Layout -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <!-- Left 4-Level Cascading Selector -->
      <div class="vexa-card flex flex-col gap-4 p-4 lg:col-span-4" style="max-height: 620px">
        <div class="grid grid-cols-1 gap-2.5">
          <div>
            <label
              class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              1. Provinsi ({{ provinces.length }})
            </label>
            <select
              class="vexa-input w-full px-3 py-1.5 text-xs"
              :value="selectedProv?.id ?? ''"
              @change="
                (e) => {
                  const p = provinces.find((x) => x.id === (e.target as HTMLSelectElement).value);
                  if (p) selectProvince(p);
                  else resetSelection();
                }
              "
            >
              <option value="">-- Pilih Provinsi --</option>
              <option v-for="p in provinces" :key="p.id" :value="p.id">
                {{ formatWilayahName(p.name) }}
              </option>
            </select>
          </div>

          <div>
            <label
              class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              2. Kabupaten / Kota ({{ regencies.length }})
            </label>
            <select
              class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
              :disabled="!selectedProv"
              :value="selectedReg?.id ?? ''"
              @change="
                (e) => {
                  const r = regencies.find((x) => x.id === (e.target as HTMLSelectElement).value);
                  if (r) selectRegency(r);
                }
              "
            >
              <option value="">-- Pilih Kab/Kota --</option>
              <option v-for="r in regencies" :key="r.id" :value="r.id">
                {{ formatWilayahName(r.name) }}
              </option>
            </select>
          </div>

          <div>
            <label
              class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              3. Kecamatan ({{ districts.length }})
            </label>
            <select
              class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
              :disabled="!selectedReg"
              :value="selectedDist?.id ?? ''"
              @change="
                (e) => {
                  const d = districts.find((x) => x.id === (e.target as HTMLSelectElement).value);
                  if (d) selectDistrict(d);
                }
              "
            >
              <option value="">-- Pilih Kecamatan --</option>
              <option v-for="d in districts" :key="d.id" :value="d.id">
                {{ formatWilayahName(d.name) }}
              </option>
            </select>
          </div>

          <div>
            <label
              class="mb-1 block text-[11px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              4. Kelurahan / Desa ({{ villages.length }})
            </label>
            <select
              class="vexa-input w-full px-3 py-1.5 text-xs disabled:opacity-50"
              :disabled="!selectedDist"
              :value="selectedVill?.id ?? ''"
              @change="
                (e) => {
                  const v = villages.find((x) => x.id === (e.target as HTMLSelectElement).value);
                  if (v) selectVillage(v);
                }
              "
            >
              <option value="">-- Pilih Kelurahan/Desa --</option>
              <option v-for="v in villages" :key="v.id" :value="v.id">{{ formatWilayahName(v.name) }}</option>
            </select>
          </div>
        </div>

        <div class="flex min-h-0 flex-1 flex-col border-t pt-3" style="border-color: var(--border-color)">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
              Daftar {{ activeLevelLabel }}
            </span>
            <Loader2 v-if="loadingLevel" :size="13" class="animate-spin" style="color: var(--primary)" />
          </div>
          <div class="mb-2">
            <VSearchInput v-model="searchTerm" :placeholder="`Cari ${activeLevelLabel.toLowerCase()}...`" />
          </div>
          <div class="flex-1 divide-y overflow-y-auto pr-1" style="border-color: var(--border-color)">
            <button
              type="button"
              v-for="item in activeList"
              :key="item.id"
              class="vexa-table-row flex w-full cursor-pointer items-center justify-between rounded px-2 py-2 text-left text-xs"
              :style="
                selectedVill?.id === item.id
                  ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
                  : {}
              "
              @click="handleListClick(item)"
            >
              <span class="truncate">{{ formatWilayahName(item.name) }}</span>
              <span class="ml-2 shrink-0 font-mono text-[10px]" style="color: var(--text-muted)">{{
                item.id
              }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Right Reusable Map Canvas + Info Strip -->
      <div class="flex flex-col gap-4 lg:col-span-8">
        <div class="vexa-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div class="flex min-w-0 items-center gap-3">
            <div
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
              style="background: var(--primary-soft); color: var(--primary)"
            >
              <MapPin :size="17" />
            </div>
            <div class="min-w-0">
              <p class="truncate text-xs font-semibold">{{ fullPath }}</p>
              <p class="mt-0.5 font-mono text-[11px]" style="color: var(--text-muted)">
                Kode: {{ selectedCode }} · {{ coords[0].toFixed(4) }}, {{ coords[1].toFixed(4) }}
              </p>
            </div>
          </div>
          <VCopyButton
            :value="`${selectedCode} — ${fullPath}`"
            label="Copy Wilayah"
            copied-label="Tersalin"
            size="sm"
          />
        </div>

        <IndonesiaMapCanvas
          :coords="coords"
          :zoom="mapZoom"
          :selected-province-id="selectedProv?.id ?? null"
          :marker-title="markerTitle"
          :marker-code="markerCode"
          :hotspots="TOP_PROVINCES"
          @select-province="selectProvinceById"
        />
      </div>
    </div>

    <!-- Regional Analytics Charts -->
    <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <VCard
        class="xl:col-span-8"
        :title="`Top Provinsi — ${chartMetric === 'volume' ? 'Volume Transaksi' : 'Cabang Aktif'}`"
        subtitle="Klik bubble di peta atau pilih provinsi di atas untuk menyorot bar secara otomatis"
      >
        <template #actions>
          <VSegmented
            v-model="chartMetric"
            :options="[
              { value: 'volume', label: 'Transaksi' },
              { value: 'outlets', label: 'Cabang' }
            ]"
          />
        </template>
        <VEChart :option="provinceChartOption" height="260px" />
      </VCard>

      <VCard class="xl:col-span-4" title="Sebaran per Pulau" subtitle="Proporsi tenant & outlet nasional (%)">
        <VEChart :option="regionDonutOption" height="260px" />
      </VCard>
    </div>
  </div>
</template>
