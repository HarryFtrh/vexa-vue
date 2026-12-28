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
    required?: boolean;
    floating?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    placeholder: 'Select option...',
    error: '',
    disabled: false,
    searchable: false,
    required: false,
    floating: true,
    id: ''
  }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();

const open = ref(false);
const focused = ref(false);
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
const useFloating = computed(() => props.floating && Boolean(props.label));
const isFloated = computed(() => open.value || Boolean(selectedOption.value));
const isFocused = computed(() => open.value || focused.value);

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
    <label v-if="!useFloating && label" :for="id || undefined" class="mb-1.5 block text-xs font-semibold">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>
    <div class="relative">
      <button
        :id="id || undefined"
        ref="triggerRef"
        type="button"
        role="combobox"
        :aria-expanded="open"
        aria-haspopup="listbox"
        :disabled="disabled"
        class="vexa-input vexa-focus-ring flex w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          useFloating ? 'py-2.5' : 'py-2',
          errorMessage
            ? 'border-danger ring-danger-soft ring-3'
            : open
              ? 'border-primary ring-primary/30 ring-3'
              : ''
        ]"
        @click="toggle"
        @focus="focused = true"
        @blur="focused = false"
      >
        <span
          class="truncate"
          :class="
            selectedOption
              ? 'text-foreground'
              : useFloating && !isFloated
                ? 'opacity-0 select-none'
                : 'text-muted'
          "
        >
          {{ selectedOption ? selectedOption.label : useFloating && !isFloated ? '\u00A0' : placeholder }}
        </span>
        <ChevronDown
          :size="14"
          class="text-muted shrink-0 transition-transform duration-150"
          :class="open ? 'rotate-180' : ''"
        />
      </button>
      <label
        v-if="useFloating"
        :for="id || undefined"
        class="vexa-floating-label"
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
      ref="listRef"
      role="listbox"
      class="vexa-dropdown-in bg-card shadow-popover fixed z-50 overflow-hidden rounded-lg p-1"
    >
      <div v-if="searchable" class="border-border relative mb-1 border-b p-1 pb-1.5">
        <Search :size="12" class="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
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
          class="hover:bg-subtle flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors"
          :class="
            String(opt.value) === String(modelValue)
              ? 'bg-primary-soft text-primary font-semibold'
              : 'text-foreground'
          "
          @click="selectOpt(opt.value)"
        >
          <span class="truncate">{{ opt.label }}</span>
          <Check v-if="String(opt.value) === String(modelValue)" :size="13" class="shrink-0" />
        </button>
        <p v-if="filtered.length === 0" class="text-muted px-2.5 py-3 text-center text-[11px]">
          No matching option
        </p>
      </div>
    </div>

    <p v-if="errorMessage" class="text-danger mt-1 text-[11px] font-medium">
      {{ errorMessage }}
    </p>
  </div>
</template>
