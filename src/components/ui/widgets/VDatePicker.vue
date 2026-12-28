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
    label?: string;
    placeholder?: string;
    error?: string | string[];
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
  }>(),
  {
    mode: 'single',
    modelValue: '',
    label: '',
    placeholder: 'Select date...',
    error: '',
    required: false,
    disabled: false,
    floating: true,
    id: ''
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', val: string | DateRangeValue): void;
}>();

const rootEl = ref<HTMLDivElement | null>(null);
const triggerEl = ref<HTMLButtonElement | null>(null);
const panelEl = ref<HTMLDivElement | null>(null);
const open = ref(false);
const focused = ref(false);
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

const errorMessage = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : props.error));
const useFloating = computed(() => props.floating && Boolean(props.label));
const isFloated = computed(() => open.value || Boolean(displayText.value));
const isFocused = computed(() => open.value || focused.value);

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
  if (props.disabled) return;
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
  if (props.mode !== 'range') {
    return props.modelValue === iso
      ? 'rounded-md bg-primary text-primary-foreground font-bold'
      : 'rounded-md text-foreground';
  }
  const s = isRangeStart(iso);
  const e = isRangeEnd(iso);
  const mid = isInRange(iso);
  let shape = 'rounded-md';
  if (s && e) shape = 'rounded-md';
  else if (s && visualRange.value.end) shape = 'rounded-l-md rounded-r-none';
  else if (e && visualRange.value.start) shape = 'rounded-r-md rounded-l-none';
  else if (mid) shape = 'rounded-none';

  if (s || e) {
    const preview = visualRange.value.isPreview && hoverIso.value === iso ? ' opacity-85' : '';
    return `${shape} bg-primary text-primary-foreground font-bold${preview}`;
  }
  if (mid) return `${shape} bg-primary-soft text-primary font-semibold`;
  return `${shape} text-foreground`;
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
    <label v-if="!useFloating && label" :for="id || undefined" class="mb-1.5 block text-xs font-semibold">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>
    <div class="relative">
      <button
        :id="id || undefined"
        ref="triggerEl"
        type="button"
        :disabled="disabled"
        class="vexa-input flex w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          useFloating ? 'py-2.5' : 'py-2',
          errorMessage
            ? 'border-danger ring-danger-soft ring-3'
            : open
              ? 'border-primary ring-primary/30 ring-3'
              : ''
        ]"
        @click="toggleOpen"
        @focus="focused = true"
        @blur="focused = false"
      >
        <span class="flex items-center gap-2 truncate">
          <Calendar class="text-muted shrink-0" :size="14" :stroke-width="1.75" />
          <span v-if="displayText" class="font-mono font-medium">{{ displayText }}</span>
          <span v-else :class="useFloating && !isFloated ? 'opacity-0 select-none' : 'text-muted'">
            {{ useFloating && !isFloated ? '\u00A0' : placeholder }}
          </span>
        </span>
        <span
          v-if="displayText && !disabled"
          class="text-muted rounded p-0.5 hover:opacity-80"
          @click.stop="clearVal"
        >
          <X :size="12" />
        </span>
      </button>
      <label
        v-if="useFloating"
        :for="id || undefined"
        class="vexa-floating-label vexa-floating-label--with-icon"
        :data-floated="isFloated ? 'true' : 'false'"
        :data-focused="isFocused ? 'true' : 'false'"
        :data-error="errorMessage ? 'true' : 'false'"
      >
        {{ label }}
        <span v-if="required" class="text-danger">*</span>
      </label>
    </div>

    <div
      v-if="open"
      ref="panelEl"
      class="vexa-modal-in bg-card shadow-popover border-border fixed z-50 w-72 max-w-[calc(100vw-1rem)] space-y-3 rounded-xl border p-3"
    >
      <!-- Presets -->
      <div class="border-border flex flex-wrap gap-1 border-b pb-2.5">
        <button
          type="button"
          class="bg-subtle hover:text-foreground cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
          @click="applyPreset(0)"
        >
          {{ mode === 'year' ? 'This Year' : mode === 'month' ? 'This Month' : 'Today' }}
        </button>
        <template v-if="mode === 'range'">
          <button
            type="button"
            class="bg-subtle hover:text-foreground cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
            @click="applyPreset(6)"
          >
            7D
          </button>
          <button
            type="button"
            class="bg-subtle hover:text-foreground cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
            @click="applyPreset(29)"
          >
            30D
          </button>
          <button
            type="button"
            class="bg-subtle hover:text-foreground cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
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
          class="bg-subtle cursor-pointer rounded-md p-1 transition hover:opacity-80"
          @click="prevNav"
        >
          <ChevronLeft :size="14" />
        </button>

        <div class="flex items-center gap-1">
          <button
            v-if="panel === 'days'"
            type="button"
            class="bg-subtle cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition hover:opacity-80"
            @click="panel = 'months'"
          >
            {{ monthNames[viewMonth] }}
          </button>
          <button
            type="button"
            class="bg-subtle cursor-pointer rounded-md px-2 py-1 font-mono text-xs font-semibold transition hover:opacity-80"
            @click="panel = panel === 'years' ? (mode === 'year' ? 'years' : 'months') : 'years'"
          >
            {{ panel === 'years' ? `${yearDecadeStart}–${yearDecadeStart + 11}` : viewYear }}
          </button>
        </div>

        <button
          type="button"
          class="bg-subtle cursor-pointer rounded-md p-1 transition hover:opacity-80"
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
          class="cursor-pointer rounded-md py-2 font-mono text-xs transition"
          :class="
            (mode === 'year' && modelValue === String(yr)) || viewYear === yr
              ? 'bg-primary text-primary-foreground font-bold'
              : 'bg-subtle text-foreground font-medium'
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
          class="cursor-pointer rounded-md py-2 text-xs transition"
          :class="
            (mode === 'month' && modelValue === `${viewYear}-${String(mIdx + 1).padStart(2, '0')}`) ||
            (mode !== 'month' && viewMonth === mIdx)
              ? 'bg-primary text-primary-foreground font-bold'
              : 'bg-subtle text-foreground font-medium'
          "
          @click="pickMonth(mIdx)"
        >
          {{ mName.slice(0, 3) }}
        </button>
      </div>

      <!-- Days Grid (Seamless Connected Range Band) -->
      <template v-else>
        <div class="text-muted grid grid-cols-7 text-center text-[10px] font-semibold">
          <span v-for="w in ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']" :key="w">{{ w }}</span>
        </div>
        <div class="grid grid-cols-7 gap-x-0 gap-y-1" @mouseleave="hoverIso = ''">
          <button
            v-for="(cell, idx) in calendarCells"
            :key="idx"
            type="button"
            :disabled="!cell.day"
            class="hover:bg-subtle relative flex h-8 w-full cursor-pointer items-center justify-center font-mono text-xs transition-colors duration-100 disabled:cursor-default"
            :class="getDayClass(cell.iso)"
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
              class="bg-primary absolute bottom-1 h-1 w-1 rounded-full"
            />
          </button>
        </div>

        <!-- Range Status Helper Footer -->
        <div
          v-if="mode === 'range'"
          class="border-border text-muted flex items-center justify-between border-t pt-2 text-[11px]"
        >
          <span v-if="!currentRange.start">Pick start date</span>
          <span v-else-if="!currentRange.end">
            {{ dayCount > 1 ? `${dayCount} days preview` : 'Pick end date' }}
          </span>
          <span v-else class="text-secondary font-mono font-medium">
            {{ dayCount }} day{{ dayCount > 1 ? 's' : '' }} selected
          </span>
          <button
            v-if="currentRange.start"
            type="button"
            class="text-primary cursor-pointer font-medium hover:underline"
            @click="clearVal"
          >
            Reset
          </button>
        </div>
      </template>
    </div>

    <p v-if="errorMessage" class="text-danger mt-1 text-[11px] font-medium">
      {{ errorMessage }}
    </p>
  </div>
</template>
