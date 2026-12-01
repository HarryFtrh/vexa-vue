<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Check, ChevronDown, Search } from '@lucide/vue';
import { attachFloating } from '@/utils/floating';

type SelectOption = string | number | { value: string | number; label: string };

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    options: SelectOption[];
    label?: string;
    placeholder?: string;
    error?: string | string[];
    disabled?: boolean;
    searchable?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    placeholder: 'Select option...',
    error: '',
    disabled: false,
    searchable: false,
    id: ''
  }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();

const open = ref(false);
const query = ref('');
const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const listRef = ref<HTMLElement | null>(null);
let stopFloating: (() => void) | null = null;

watch(open, async (isOpen) => {
  stopFloating?.();
  stopFloating = null;
  if (!isOpen) return;
  await nextTick();
  if (triggerRef.value && listRef.value) {
    stopFloating = attachFloating(triggerRef.value, listRef.value, {
      placement: 'bottom-start',
      offsetPx: 6,
      matchWidth: true
    });
  }
});

const normalized = computed(() =>
  props.options.map((opt) => (typeof opt === 'object' ? opt : { value: opt, label: String(opt) }))
);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return normalized.value;
  return normalized.value.filter((opt) => opt.label.toLowerCase().includes(q));
});

const selectedOption = computed(() =>
  normalized.value.find((opt) => String(opt.value) === String(props.modelValue))
);

const errorMessage = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : props.error));

const toggle = () => {
  if (props.disabled) return;
  open.value = !open.value;
  if (!open.value) query.value = '';
};

const selectOpt = (val: string | number) => {
  emit('update:modelValue', String(val));
  open.value = false;
  query.value = '';
};

const onOutside = (e: MouseEvent) => {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    open.value = false;
    query.value = '';
  }
};

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) {
    open.value = false;
    query.value = '';
  }
};

onMounted(() => {
  window.addEventListener('mousedown', onOutside);
  window.addEventListener('keydown', onKey);
});

onBeforeUnmount(() => {
  stopFloating?.();
  window.removeEventListener('mousedown', onOutside);
  window.removeEventListener('keydown', onKey);
});
</script>

<template>
  <div ref="rootRef" class="relative">
    <label v-if="label" :for="id || undefined" class="mb-1.5 block text-xs font-semibold">{{ label }}</label>
    <button
      :id="id || undefined"
      ref="triggerRef"
      type="button"
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :disabled="disabled"
      class="vexa-input vexa-focus-ring flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50"
      :style="
        errorMessage
          ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px var(--danger-soft)' }
          : open
            ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 3px var(--primary-ring)' }
            : {}
      "
      @click="toggle"
    >
      <span class="truncate" :style="{ color: selectedOption ? 'var(--text-primary)' : 'var(--text-muted)' }">
        {{ selectedOption ? selectedOption.label : placeholder }}
      </span>
      <ChevronDown
        :size="14"
        class="shrink-0 transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
        style="color: var(--text-muted)"
      />
    </button>

    <div
      v-if="open"
      ref="listRef"
      role="listbox"
      class="vexa-dropdown-in fixed z-50 overflow-hidden rounded-lg p-1"
      style="background-color: var(--bg-card); box-shadow: var(--shadow-dropdown)"
    >
      <div
        v-if="searchable"
        class="relative mb-1 border-b p-1 pb-1.5"
        style="border-color: var(--border-color)"
      >
        <Search
          :size="12"
          class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          style="color: var(--text-muted)"
        />
        <input
          v-model="query"
          type="text"
          placeholder="Search..."
          class="vexa-input w-full py-1 pr-2 pl-7 text-[11px]"
          @click.stop
        />
      </div>
      <div class="max-h-56 overflow-y-auto">
        <button
          v-for="opt in filtered"
          :key="String(opt.value)"
          type="button"
          role="option"
          :aria-selected="String(opt.value) === String(modelValue)"
          class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition"
          :style="
            String(opt.value) === String(modelValue)
              ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
              : { color: 'var(--text-primary)' }
          "
          @click="selectOpt(opt.value)"
        >
          <span class="truncate">{{ opt.label }}</span>
          <Check v-if="String(opt.value) === String(modelValue)" :size="13" class="shrink-0" />
        </button>
        <p
          v-if="filtered.length === 0"
          class="px-2.5 py-3 text-center text-[11px]"
          style="color: var(--text-muted)"
        >
          No matching option
        </p>
      </div>
    </div>

    <p v-if="errorMessage" class="mt-1 text-[11px] font-medium" style="color: var(--danger)">
      {{ errorMessage }}
    </p>
  </div>
</template>
