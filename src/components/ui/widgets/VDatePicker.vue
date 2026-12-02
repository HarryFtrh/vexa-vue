<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { Calendar, ChevronLeft, ChevronRight, X } from '@lucide/vue';
import type { DateRangeValue } from '@/utils/theme';
import { attachFloating } from '@/utils/floating';

type PickerMode = 'single' | 'range' | 'month' | 'year';
type PanelView = 'days' | 'months' | 'years';

const props = withDefaults(
  defineProps<{
    mode?: PickerMode;
    modelValue?: string | DateRangeValue;
    placeholder?: string;
  }>(),
  { mode: 'single', modelValue: '', placeholder: 'Select date...' }
);

const emit = defineEmits<{
  (e: 'update:modelValue', val: string | DateRangeValue): void;
}>();

const rootEl = ref<HTMLDivElement | null>(null);
const triggerEl = ref<HTMLButtonElement | null>(null);
const panelEl = ref<HTMLDivElement | null>(null);
const open = ref(false);
let stopFloating: (() => void) | null = null;

watch(open, async (isOpen) => {
  stopFloating?.();
  stopFloating = null;
  if (!isOpen) return;
  await nextTick();
  if (triggerEl.value && panelEl.value) {
    stopFloating = attachFloating(triggerEl.value, panelEl.value, {
      placement: 'bottom-start',
      offsetPx: 8
    });
  }
});
const hoverIso = ref('');

const now = new Date();
const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const viewYear = ref(now.getFullYear());
const viewMonth = ref(now.getMonth());
const panel = ref<PanelView>('days');

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const toIso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const formatDisplay = (iso: string) => {
  if (!iso) return '';
  if (props.mode === 'year') return iso;
  if (props.mode === 'month') {
    const [y, m] = iso.split('-').map(Number);
    return `${monthNames[m - 1]?.slice(0, 3)} ${y}`;
  }
  const [y, m, d] = iso.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${monthNames[m - 1]?.slice(0, 3)} ${y}`;
};

const currentRange = computed<DateRangeValue>(() => {
  if (props.mode === 'range' && typeof props.modelValue === 'object' && props.modelValue) {
    return props.modelValue;
  }
  return { start: '', end: '' };
});

// Effective visual range (includes live hover preview when picking end date)
const visualRange = computed<{ start: string; end: string; isPreview: boolean }>(() => {
  const { start, end } = currentRange.value;
  if (start && end) return { start, end, isPreview: false };
  if (start && hoverIso.value) {
    return hoverIso.value < start
      ? { start: hoverIso.value, end: start, isPreview: true }
      : { start, end: hoverIso.value, isPreview: true };
  }
  return { start, end: '', isPreview: false };
});

const dayCount = computed(() => {
  const { start, end } = visualRange.value;
  if (!start || !end) return 0;
  const a = new Date(`${start}T00:00:00`).getTime();
  const b = new Date(`${end}T00:00:00`).getTime();
  return Math.round(Math.abs(b - a) / 86400000) + 1;
});

const displayText = computed(() => {
  if (props.mode !== 'range') {
    const val = typeof props.modelValue === 'string' ? props.modelValue : '';
    return val ? formatDisplay(val) : '';
  }
  const { start, end } = currentRange.value;
  if (start && end) return `${formatDisplay(start)} — ${formatDisplay(end)}`;
  if (start) return `${formatDisplay(start)} — ...`;
  return '';
});

const yearDecadeStart = computed(() => Math.floor(viewYear.value / 12) * 12);
const yearGrid = computed(() => Array.from({ length: 12 }, (_, i) => yearDecadeStart.value + i));

const calendarCells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const cells: Array<{ day: number | null; iso: string }> = [];
  for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: '' });
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, iso: toIso(viewYear.value, viewMonth.value, d) });
  }
  return cells;
});

const syncViewToValue = () => {
  const iso =
    props.mode === 'range'
      ? currentRange.value.start
      : typeof props.modelValue === 'string'
        ? props.modelValue
        : '';
  if (!iso) return;
  const parts = iso.split('-').map(Number);
  if (parts[0]) viewYear.value = parts[0];
  if (parts[1]) viewMonth.value = parts[1] - 1;
};

const toggleOpen = () => {
  open.value = !open.value;
  hoverIso.value = '';
  if (open.value) {
    syncViewToValue();
    panel.value = props.mode === 'year' ? 'years' : props.mode === 'month' ? 'months' : 'days';
  }
};

const prevNav = () => {
  if (panel.value === 'years') viewYear.value -= 12;
  else if (panel.value === 'months') viewYear.value -= 1;
  else if (viewMonth.value === 0) {
    viewMonth.value = 11;
    viewYear.value -= 1;
  } else viewMonth.value -= 1;
};

const nextNav = () => {
  if (panel.value === 'years') viewYear.value += 12;
  else if (panel.value === 'months') viewYear.value += 1;
  else if (viewMonth.value === 11) {
    viewMonth.value = 0;
    viewYear.value += 1;
  } else viewMonth.value += 1;
};

const isRangeStart = (iso: string) =>
  props.mode === 'range' && Boolean(iso) && visualRange.value.start === iso;
const isRangeEnd = (iso: string) => props.mode === 'range' && Boolean(iso) && visualRange.value.end === iso;
const isInRange = (iso: string) => {
  if (!iso || props.mode !== 'range') return false;
  const { start, end } = visualRange.value;
  if (!start || !end) return false;
  return iso > start && iso < end;
};

const getDayClass = (iso: string) => {
  if (!iso) return 'invisible';
  if (props.mode !== 'range') return 'rounded-md';
  const s = isRangeStart(iso);
  const e = isRangeEnd(iso);
  const mid = isInRange(iso);
  if (s && e) return 'rounded-md';
  if (s && visualRange.value.end) return 'rounded-l-md rounded-r-none';
  if (e && visualRange.value.start) return 'rounded-r-md rounded-l-none';
  if (mid) return 'rounded-none';
  return 'rounded-md';
};

const getDayStyle = (iso: string) => {
  if (!iso) return {};
  if (props.mode !== 'range') {
    if (props.modelValue === iso) {
      return { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700 };
    }
    return { color: 'var(--text-primary)' };
  }
  const s = isRangeStart(iso);
  const e = isRangeEnd(iso);
  if (s || e) {
    return {
      backgroundColor: 'var(--primary)',
      color: 'var(--primary-foreground)',
      fontWeight: 700,
      opacity: visualRange.value.isPreview && hoverIso.value === iso ? 0.85 : 1
    };
  }
  if (isInRange(iso)) {
    return {
      backgroundColor: 'var(--primary-soft)',
      color: 'var(--primary)',
      fontWeight: 600
    };
  }
  return { color: 'var(--text-primary)' };
};

const pickDay = (iso: string) => {
  if (!iso) return;
  if (props.mode === 'single') {
    emit('update:modelValue', iso);
    open.value = false;
    return;
  }
  const { start, end } = currentRange.value;
  if (!start || (start && end)) {
    emit('update:modelValue', { start: iso, end: '' });
    hoverIso.value = iso;
  } else if (iso < start) {
    emit('update:modelValue', { start: iso, end: start });
    hoverIso.value = '';
    open.value = false;
  } else {
    emit('update:modelValue', { start, end: iso });
    hoverIso.value = '';
    open.value = false;
  }
};

const pickMonth = (monthIdx: number) => {
  viewMonth.value = monthIdx;
  if (props.mode === 'month') {
    emit('update:modelValue', `${viewYear.value}-${String(monthIdx + 1).padStart(2, '0')}`);
    open.value = false;
    return;
  }
  panel.value = 'days';
};

const pickYear = (year: number) => {
  viewYear.value = year;
  if (props.mode === 'year') {
    emit('update:modelValue', String(year));
    open.value = false;
    return;
  }
  panel.value = 'months';
};

const applyPreset = (days: number | 'month') => {
  const end = new Date();
  const start =
    days === 'month'
      ? new Date(end.getFullYear(), end.getMonth(), 1)
      : new Date(end.getFullYear(), end.getMonth(), end.getDate() - days);
  const sIso = toIso(start.getFullYear(), start.getMonth(), start.getDate());
  const eIso = toIso(end.getFullYear(), end.getMonth(), end.getDate());
  if (props.mode === 'range') {
    emit('update:modelValue', { start: sIso, end: eIso });
  } else if (props.mode === 'month') {
    emit('update:modelValue', `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}`);
  } else if (props.mode === 'year') {
    emit('update:modelValue', String(end.getFullYear()));
  } else {
    emit('update:modelValue', eIso);
  }
  viewYear.value = end.getFullYear();
  viewMonth.value = end.getMonth();
  hoverIso.value = '';
  open.value = false;
};

const clearVal = () => {
  hoverIso.value = '';
  emit('update:modelValue', props.mode === 'range' ? { start: '', end: '' } : '');
};

const handleOutside = (e: MouseEvent) => {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) {
    open.value = false;
    hoverIso.value = '';
  }
};

onMounted(() => document.addEventListener('mousedown', handleOutside));
onUnmounted(() => {
  stopFloating?.();
  document.removeEventListener('mousedown', handleOutside);
});
</script>

<template>
  <div ref="rootEl" class="relative inline-block w-full">
    <button
      ref="triggerEl"
      type="button"
      class="vexa-input flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs"
      @click="toggleOpen"
    >
      <span class="flex items-center gap-2 truncate">
        <Calendar :size="14" :stroke-width="1.75" style="color: var(--text-muted)" />
        <span v-if="displayText" class="font-mono font-medium">{{ displayText }}</span>
        <span v-else style="color: var(--text-muted)">{{ placeholder }}</span>
      </span>
      <span
        v-if="displayText"
        class="rounded p-0.5 hover:opacity-80"
        style="color: var(--text-muted)"
        @click.stop="clearVal"
      >
        <X :size="12" />
      </span>
    </button>

    <div
      v-if="open"
      ref="panelEl"
      class="vexa-modal-in fixed z-50 w-72 max-w-[calc(100vw-1rem)] space-y-3 rounded-xl p-3"
      style="
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-dropdown);
      "
    >
      <!-- Presets -->
      <div class="flex flex-wrap gap-1 border-b pb-2.5" style="border-color: var(--border-color)">
        <button
          type="button"
          class="vexa-table-row cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
          style="background: var(--bg-subtle)"
          @click="applyPreset(0)"
        >
          {{ mode === 'year' ? 'This Year' : mode === 'month' ? 'This Month' : 'Today' }}
        </button>
        <template v-if="mode === 'range'">
          <button
            type="button"
            class="vexa-table-row cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
            style="background: var(--bg-subtle)"
            @click="applyPreset(6)"
          >
            7D
          </button>
          <button
            type="button"
            class="vexa-table-row cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
            style="background: var(--bg-subtle)"
            @click="applyPreset(29)"
          >
            30D
          </button>
          <button
            type="button"
            class="vexa-table-row cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
            style="background: var(--bg-subtle)"
            @click="applyPreset('month')"
          >
            This Month
          </button>
        </template>
      </div>

      <!-- Interactive Month / Year Header -->
      <div class="flex items-center justify-between gap-1">
        <button
          type="button"
          class="cursor-pointer rounded-md p-1 transition hover:opacity-80"
          style="background: var(--bg-subtle)"
          @click="prevNav"
        >
          <ChevronLeft :size="14" />
        </button>

        <div class="flex items-center gap-1">
          <button
            v-if="panel === 'days'"
            type="button"
            class="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition hover:opacity-80"
            style="background: var(--bg-subtle)"
            @click="panel = 'months'"
          >
            {{ monthNames[viewMonth] }}
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-md px-2 py-1 font-mono text-xs font-semibold transition hover:opacity-80"
            style="background: var(--bg-subtle)"
            @click="panel = panel === 'years' ? (mode === 'year' ? 'years' : 'months') : 'years'"
          >
            {{ panel === 'years' ? `${yearDecadeStart}–${yearDecadeStart + 11}` : viewYear }}
          </button>
        </div>

        <button
          type="button"
          class="cursor-pointer rounded-md p-1 transition hover:opacity-80"
          style="background: var(--bg-subtle)"
          @click="nextNav"
        >
          <ChevronRight :size="14" />
        </button>
      </div>

      <!-- Years Grid -->
      <div v-if="panel === 'years'" class="grid grid-cols-3 gap-1.5">
        <button
          v-for="yr in yearGrid"
          :key="yr"
          type="button"
          class="cursor-pointer rounded-md py-2 font-mono text-xs font-medium transition"
          :style="
            (mode === 'year' && modelValue === String(yr)) || viewYear === yr
              ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700 }
              : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
          "
          @click="pickYear(yr)"
        >
          {{ yr }}
        </button>
      </div>

      <!-- Months Grid -->
      <div v-else-if="panel === 'months'" class="grid grid-cols-3 gap-1.5">
        <button
          v-for="(mName, mIdx) in monthNames"
          :key="mName"
          type="button"
          class="cursor-pointer rounded-md py-2 text-xs font-medium transition"
          :style="
            (mode === 'month' && modelValue === `${viewYear}-${String(mIdx + 1).padStart(2, '0')}`) ||
            (mode !== 'month' && viewMonth === mIdx)
              ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', fontWeight: 700 }
              : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
          "
          @click="pickMonth(mIdx)"
        >
          {{ mName.slice(0, 3) }}
        </button>
      </div>

      <!-- Days Grid (Seamless Connected Range Band) -->
      <template v-else>
        <div class="grid grid-cols-7 text-center text-[10px] font-semibold" style="color: var(--text-muted)">
          <span v-for="w in ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']" :key="w">{{ w }}</span>
        </div>
        <div class="grid grid-cols-7 gap-x-0 gap-y-1" @mouseleave="hoverIso = ''">
          <button
            v-for="(cell, idx) in calendarCells"
            :key="idx"
            type="button"
            :disabled="!cell.day"
            class="relative flex h-8 w-full cursor-pointer items-center justify-center font-mono text-xs transition-colors duration-100 hover:bg-[var(--bg-subtle)] disabled:cursor-default"
            :class="getDayClass(cell.iso)"
            :style="getDayStyle(cell.iso)"
            @mouseenter="mode === 'range' && cell.iso && (hoverIso = cell.iso)"
            @click="pickDay(cell.iso)"
          >
            {{ cell.day ?? '' }}
            <span
              v-if="
                cell.iso === todayIso &&
                !isRangeStart(cell.iso) &&
                !isRangeEnd(cell.iso) &&
                modelValue !== cell.iso
              "
              class="absolute bottom-1 h-1 w-1 rounded-full"
              style="background-color: var(--primary)"
            />
          </button>
        </div>

        <!-- Range Status Helper Footer -->
        <div
          v-if="mode === 'range'"
          class="flex items-center justify-between border-t pt-2 text-[11px]"
          style="border-color: var(--border-color); color: var(--text-muted)"
        >
          <span v-if="!currentRange.start">Pick start date</span>
          <span v-else-if="!currentRange.end">
            {{ dayCount > 1 ? `${dayCount} days preview` : 'Pick end date' }}
          </span>
          <span v-else class="font-mono font-medium" style="color: var(--text-secondary)">
            {{ dayCount }} day{{ dayCount > 1 ? 's' : '' }} selected
          </span>
          <button
            v-if="currentRange.start"
            type="button"
            class="cursor-pointer font-medium hover:underline"
            style="color: var(--primary)"
            @click="clearVal"
          >
            Reset
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
