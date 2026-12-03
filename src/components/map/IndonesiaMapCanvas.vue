<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PROVINCE_COORDS } from '@/data';
import { getChartPalette } from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import VSegmented from '@/components/ui/navigation/VSegmented.vue';

interface MapHotspot {
  id: string;
  name: string;
  volume: number;
  outlets: number;
}

type MapStyle = 'clean' | 'satellite' | 'terrain' | 'street';

const props = withDefaults(
  defineProps<{
    coords: [number, number];
    zoom?: number;
    selectedProvinceId?: string | null;
    markerTitle?: string;
    markerCode?: string;
    hotspots?: MapHotspot[];
    height?: string;
  }>(),
  { zoom: 5, selectedProvinceId: null, markerTitle: '', markerCode: '', hotspots: () => [], height: '520px' }
);

const emit = defineEmits<{ (e: 'select-province', id: string): void }>();

const { theme } = useTheme();
const mapEl = ref<HTMLDivElement | null>(null);
const mapStyle = ref<MapStyle>('clean');
const mapStyles = [
  { value: 'clean', label: 'Clean' },
  { value: 'satellite', label: 'Satellite' },
  { value: 'terrain', label: 'Terrain' },
  { value: 'street', label: 'Street' }
];

let map: L.Map | null = null;
let tileGroup: L.LayerGroup | null = null;
let hotspotLayer: L.LayerGroup | null = null;
let marker: L.Marker | null = null;

const createPinIcon = () =>
  L.divIcon({
    className: 'vexa-map-pin',
    html: `<div class="bg-primary" style="width:16px; height:16px; border-radius:9999px; border:3px solid var(--bg-card); box-shadow:0 0 0 4px var(--primary-ring), 0 4px 12px rgba(0,0,0,0.28)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });

const updateTileLayer = () => {
  if (!map) return;
  if (tileGroup) tileGroup.remove();
  tileGroup = L.layerGroup().addTo(map);

  if (mapStyle.value === 'clean') {
    const isDark = theme.mode === 'dark';
    const base = isDark ? 'Canvas/World_Dark_Gray_Base' : 'Canvas/World_Light_Gray_Base';
    const refLabels = isDark ? 'Canvas/World_Dark_Gray_Reference' : 'Canvas/World_Light_Gray_Reference';
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${base}/MapServer/tile/{z}/{y}/{x}`, {
      attribution: '&copy; Esri',
      maxZoom: 16
    }).addTo(tileGroup);
    L.tileLayer(
      `https://server.arcgisonline.com/ArcGIS/rest/services/${refLabels}/MapServer/tile/{z}/{y}/{x}`,
      { maxZoom: 16, opacity: 0.9 }
    ).addTo(tileGroup);
  } else if (mapStyle.value === 'satellite') {
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri World Imagery', maxZoom: 18 }
    ).addTo(tileGroup);
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18, opacity: 0.85 }
    ).addTo(tileGroup);
  } else if (mapStyle.value === 'terrain') {
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri Topo', maxZoom: 18 }
    ).addTo(tileGroup);
  } else {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(tileGroup);
  }
};

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderHotspots = () => {
  if (!map) return;
  if (hotspotLayer) hotspotLayer.remove();
  hotspotLayer = L.layerGroup().addTo(map);

  const palette = getChartPalette(theme.mode, theme.preset, theme.customColor);
  for (const item of props.hotspots) {
    const pos = PROVINCE_COORDS[item.id];
    if (!pos) continue;
    const isSel = props.selectedProvinceId === item.id;
    const radius = Math.max(7, Math.round(item.volume / 24));
    const circle = L.circleMarker(pos, {
      radius: isSel ? radius + 3 : radius,
      color: palette.card,
      weight: isSel ? 2.5 : 1.5,
      fillColor: isSel ? palette.success : palette.info,
      fillOpacity: isSel ? 0.85 : 0.42
    });
    circle.bindTooltip(
      `<div style="font-size:11px;font-weight:600">${escapeHtml(item.name)}</div><div style="font-size:10px;opacity:0.8">${escapeHtml(item.volume)}k transaksi · ${escapeHtml(item.outlets)} cabang</div>`,
      { direction: 'top', offset: [0, -6] }
    );
    circle.on('click', () => emit('select-province', item.id));
    circle.addTo(hotspotLayer);
  }
};

const syncViewport = () => {
  if (!map) return;
  map.flyTo(props.coords, props.zoom, { duration: 0.85 });
  if (marker) {
    marker.remove();
    marker = null;
  }
  if (props.markerTitle) {
    marker = L.marker(props.coords, { icon: createPinIcon() })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:var(--font-sans);min-width:160px">
          <div style="font-weight:700;font-size:13px;margin-bottom:2px">${escapeHtml(props.markerTitle)}</div>
          <div style="font-family:var(--font-mono);font-size:11px;opacity:0.75">Kode: ${escapeHtml(props.markerCode)}</div>
        </div>`
      )
      .openPopup();
  }
};

watch([() => theme.mode, mapStyle], updateTileLayer);
watch(
  [() => props.selectedProvinceId, () => props.hotspots, () => theme.mode, () => theme.preset],
  renderHotspots
);
watch([() => props.coords, () => props.zoom, () => props.markerTitle, () => props.markerCode], syncViewport);

onMounted(() => {
  if (mapEl.value) {
    map = L.map(mapEl.value, { zoomControl: true }).setView(props.coords, props.zoom);
    updateTileLayer();
    renderHotspots();
  }
});

onUnmounted(() => {
  map?.remove();
  map = null;
});
</script>

<template>
  <div
    class="vexa-card relative flex-1 overflow-hidden"
    :class="mapStyle === 'street' ? 'vexa-osm-dark' : ''"
    :style="{ minHeight: height }"
  >
    <div class="absolute top-3 right-3 z-[400]">
      <VSegmented v-model="mapStyle" :options="mapStyles" accent />
    </div>
    <div ref="mapEl" class="z-10 h-full w-full" :style="{ minHeight: height }" />
  </div>
</template>
