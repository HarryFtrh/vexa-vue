<script setup lang="ts">
import { computed } from 'vue';
import { nowInTimezone } from '@/utils/datetime';
import VDatePicker from './VDatePicker.vue';

export interface DateRangeValue {
  start: string;
  end: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: DateRangeValue;
    label?: string;
    placeholder?: string;
    error?: string | string[];
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    showPresets?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    placeholder: 'Select date range...',
    error: '',
    required: false,
    disabled: false,
    floating: true,
    showPresets: true,
    id: ''
  }
);

const useFloating = computed(() => props.floating && Boolean(props.label));

const emit = defineEmits<{
  'update:modelValue': [value: DateRangeValue];
}>();

type PresetKey = 'today' | '7d' | 'this_month' | 'last_month' | 'quarter' | 'ytd';

function getPresetRange(preset: PresetKey): DateRangeValue {
  const today = nowInTimezone();
  const fmt = 'YYYY-MM-DD';
  if (preset === 'today') {
    const d = today.format(fmt);
    return { start: d, end: d };
  }
  if (preset === '7d') {
    return { start: today.subtract(6, 'day').format(fmt), end: today.format(fmt) };
  }
  if (preset === 'this_month') {
    return {
      start: today.startOf('month').format(fmt),
      end: today.endOf('month').format(fmt)
    };
  }
  if (preset === 'last_month') {
    const prev = today.subtract(1, 'month');
    return {
      start: prev.startOf('month').format(fmt),
      end: prev.endOf('month').format(fmt)
    };
  }
  if (preset === 'quarter') {
    const qStartMonth = Math.floor(today.month() / 3) * 3;
    const start = today.month(qStartMonth).startOf('month');
    return {
      start: start.format(fmt),
      end: start.add(2, 'month').endOf('month').format(fmt)
    };
  }
  return { start: today.startOf('year').format(fmt), end: today.format(fmt) };
}

function applyPreset(preset: PresetKey) {
  emit('update:modelValue', getPresetRange(preset));
}

function isPresetActive(preset: PresetKey): boolean {
  const r = getPresetRange(preset);
  return props.modelValue.start === r.start && props.modelValue.end === r.end;
}

function handlePickerUpdate(val: string | DateRangeValue) {
  if (typeof val === 'string') {
    emit('update:modelValue', { start: val, end: val });
  } else {
    emit('update:modelValue', val);
  }
}

const presets: { key: PresetKey; label: string }[] = [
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
    <label v-if="!useFloating && label" :for="id || undefined" class="text-foreground text-xs font-medium">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>
    <div class="flex flex-wrap items-center gap-2">
      <VDatePicker
        :id="id || undefined"
        mode="range"
        :model-value="props.modelValue"
        :label="useFloating ? label : ''"
        :placeholder="placeholder"
        :error="error"
        :required="required"
        :disabled="disabled"
        :floating="floating"
        @update:model-value="handlePickerUpdate"
      />

      <div v-if="showPresets" class="flex flex-wrap items-center gap-1">
        <button
          v-for="p in presets"
          :key="p.key"
          type="button"
          class="rounded-control text-2xs cursor-pointer border px-2.5 py-1.5 font-medium transition-colors"
          :class="
            isPresetActive(p.key)
              ? 'border-primary bg-primary-soft text-primary'
              : 'border-border bg-subtle text-foreground hover:border-primary hover:text-primary'
          "
          @click="applyPreset(p.key)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>
  </div>
</template>
