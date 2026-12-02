<script setup lang="ts">
import { Calendar } from '@lucide/vue';
import { nowInTimezone } from '@/utils/datetime';

export interface DateRangeValue {
  start: string;
  end: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: DateRangeValue;
    label?: string;
    showPresets?: boolean;
  }>(),
  {
    label: '',
    showPresets: true
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: DateRangeValue];
}>();

function applyPreset(preset: 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd') {
  const today = nowInTimezone();
  const fmt = 'YYYY-MM-DD';
  if (preset === 'today') {
    const d = today.format(fmt);
    emit('update:modelValue', { start: d, end: d });
  } else if (preset === '7d') {
    emit('update:modelValue', { start: today.subtract(6, 'day').format(fmt), end: today.format(fmt) });
  } else if (preset === 'this_month') {
    emit('update:modelValue', {
      start: today.startOf('month').format(fmt),
      end: today.endOf('month').format(fmt)
    });
  } else if (preset === 'last_month') {
    const prev = today.subtract(1, 'month');
    emit('update:modelValue', {
      start: prev.startOf('month').format(fmt),
      end: prev.endOf('month').format(fmt)
    });
  } else if (preset === 'quarter') {
    const qStartMonth = Math.floor(today.month() / 3) * 3;
    const start = today.month(qStartMonth).startOf('month');
    emit('update:modelValue', {
      start: start.format(fmt),
      end: start.add(2, 'month').endOf('month').format(fmt)
    });
  } else {
    emit('update:modelValue', { start: today.startOf('year').format(fmt), end: today.format(fmt) });
  }
}

const presets: { key: 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd'; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'ytd', label: 'YTD' }
];
</script>

<template>
  <div class="flex flex-col gap-2">
    <label v-if="label" class="text-foreground text-xs font-medium">{{ label }}</label>
    <div class="flex flex-wrap items-center gap-2">
      <div
        class="border-border bg-input flex max-w-full flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs"
      >
        <Calendar class="text-muted h-3.5 w-3.5 shrink-0" />
        <input
          :value="props.modelValue.start"
          type="date"
          aria-label="Start date"
          class="text-foreground min-w-0 bg-transparent font-mono text-xs outline-none"
          @input="
            emit('update:modelValue', {
              ...props.modelValue,
              start: ($event.target as HTMLInputElement).value
            })
          "
        />
        <span class="text-muted">–</span>
        <input
          :value="props.modelValue.end"
          type="date"
          aria-label="End date"
          class="text-foreground min-w-0 bg-transparent font-mono text-xs outline-none"
          @input="
            emit('update:modelValue', {
              ...props.modelValue,
              end: ($event.target as HTMLInputElement).value
            })
          "
        />
      </div>

      <div v-if="showPresets" class="flex flex-wrap items-center gap-1">
        <button
          v-for="p in presets"
          :key="p.key"
          type="button"
          class="border-border bg-subtle text-foreground hover:border-primary hover:text-primary rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium transition-colors"
          @click="applyPreset(p.key)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>
  </div>
</template>
