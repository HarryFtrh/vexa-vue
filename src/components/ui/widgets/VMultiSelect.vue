<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { Check, ChevronDown, Search, X } from '@lucide/vue';
import { attachFloating } from '@/utils/floating';

interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: string[];
    options: Array<string | MultiSelectOption>;
    label?: string;
    placeholder?: string;
    searchable?: boolean;
    disabled?: boolean;
    error?: string;
  }>(),
  {
    label: '',
    placeholder: 'Select items...',
    searchable: true,
    disabled: false,
    error: ''
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
}>();

const open = ref(false);
const query = ref('');
const rootEl = ref<HTMLElement | null>(null);
const triggerEl = ref<HTMLElement | null>(null);
const listEl = ref<HTMLElement | null>(null);
let stopFloating: (() => void) | null = null;

watch(open, async (isOpen) => {
  stopFloating?.();
  stopFloating = null;
  if (!isOpen) return;
  await nextTick();
  if (triggerEl.value && listEl.value) {
    stopFloating = attachFloating(triggerEl.value, listEl.value, {
      placement: 'bottom-start',
      offsetPx: 6,
      matchWidth: true
    });
  }
});

const normalized = computed<MultiSelectOption[]>(() =>
  props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return normalized.value;
  return normalized.value.filter(
    (o) =>
      o.label.toLowerCase().includes(q) ||
      o.value.toLowerCase().includes(q) ||
      (o.description && o.description.toLowerCase().includes(q))
  );
});

const selectedOptions = computed(() => normalized.value.filter((o) => props.modelValue.includes(o.value)));

const toggleOption = (val: string) => {
  if (props.modelValue.includes(val)) {
    emit(
      'update:modelValue',
      props.modelValue.filter((v) => v !== val)
    );
  } else {
    emit('update:modelValue', [...props.modelValue, val]);
  }
};

const removeTag = (val: string) => {
  if (props.disabled) return;
  emit(
    'update:modelValue',
    props.modelValue.filter((v) => v !== val)
  );
};

const selectAll = () => {
  emit(
    'update:modelValue',
    normalized.value.map((o) => o.value)
  );
};

const clearAll = () => {
  emit('update:modelValue', []);
};

const handleOutside = (e: MouseEvent) => {
  if (open.value && rootEl.value && !rootEl.value.contains(e.target as Node)) {
    open.value = false;
  }
};

const handleKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) open.value = false;
};

onMounted(() => {
  document.addEventListener('mousedown', handleOutside);
  document.addEventListener('keydown', handleKey);
});

onUnmounted(() => {
  stopFloating?.();
  document.removeEventListener('mousedown', handleOutside);
  document.removeEventListener('keydown', handleKey);
});
</script>

<template>
  <div ref="rootEl" class="relative space-y-1.5">
    <label v-if="label" class="text-secondary block text-xs font-medium">
      {{ label }}
    </label>

    <button
      ref="triggerEl"
      type="button"
      :disabled="disabled"
      :aria-expanded="open"
      aria-haspopup="listbox"
      class="vexa-focus-ring flex min-h-[36px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-50"
      :style="{
        backgroundColor: 'var(--bg-card)',
        borderColor: error ? 'var(--danger)' : open ? 'var(--primary)' : 'var(--border-color)',
        color: 'var(--text-primary)'
      }"
      @click="open = !open"
    >
      <div class="flex flex-1 flex-wrap items-center gap-1">
        <template v-if="selectedOptions.length > 0">
          <span
            v-for="item in selectedOptions"
            :key="item.value"
            class="bg-primary-soft text-primary inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
          >
            {{ item.label }}
            <span
              role="button"
              tabindex="-1"
              class="cursor-pointer rounded hover:opacity-70"
              @click.stop="removeTag(item.value)"
            >
              <X :size="11" />
            </span>
          </span>
        </template>
        <span v-else class="text-muted px-0.5">{{ placeholder }}</span>
      </div>
      <ChevronDown
        :size="14"
        class="text-muted shrink-0 transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <div
      v-if="open"
      ref="listEl"
      role="listbox"
      class="vexa-dropdown-in bg-card border-border shadow-popover fixed z-50 overflow-hidden rounded-lg border"
    >
      <div v-if="searchable" class="border-border flex items-center gap-2 border-b px-2.5 py-2">
        <Search class="text-muted" :size="13" />
        <input
          v-model="query"
          type="text"
          placeholder="Filter options..."
          class="text-foreground w-full bg-transparent text-xs outline-none"
        />
      </div>

      <div
        class="border-border bg-subtle flex items-center justify-between border-b px-2.5 py-1.5 text-[11px]"
      >
        <span class="text-muted">{{ modelValue.length }} selected</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="text-primary cursor-pointer font-medium hover:underline"
            @click="selectAll"
          >
            Select all
          </button>
          <button
            type="button"
            class="text-muted cursor-pointer font-medium hover:underline"
            @click="clearAll"
          >
            Clear
          </button>
        </div>
      </div>

      <div class="max-h-52 overflow-y-auto p-1">
        <button
          v-for="opt in filtered"
          :key="opt.value"
          type="button"
          role="option"
          :aria-selected="modelValue.includes(opt.value)"
          class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition"
          @click="toggleOption(opt.value)"
        >
          <div class="min-w-0">
            <div class="text-foreground truncate font-medium">{{ opt.label }}</div>
            <div v-if="opt.description" class="text-muted truncate text-[11px]">
              {{ opt.description }}
            </div>
          </div>
          <span
            class="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition"
            :style="
              modelValue.includes(opt.value)
                ? {
                    backgroundColor: 'var(--primary)',
                    borderColor: 'var(--primary)',
                    color: 'var(--primary-foreground)'
                  }
                : { borderColor: 'var(--border-strong)' }
            "
          >
            <Check v-if="modelValue.includes(opt.value)" :size="11" :stroke-width="2.5" />
          </span>
        </button>
        <p v-if="filtered.length === 0" class="text-muted px-3 py-4 text-center text-xs">
          No matching options
        </p>
      </div>
    </div>

    <p v-if="error" class="text-danger text-[11px]">{{ error }}</p>
  </div>
</template>
