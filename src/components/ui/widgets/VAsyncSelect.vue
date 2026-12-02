<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ChevronDown, Loader2, Search, X } from '@lucide/vue';

export interface AsyncSelectOption {
  value: string;
  label: string;
  subtitle?: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: string | null;
    onSearch: (query: string) => Promise<AsyncSelectOption[]>;
    label?: string;
    placeholder?: string;
    initialLabel?: string;
    debounceMs?: number;
    error?: string;
    disabled?: boolean;
  }>(),
  {
    label: '',
    placeholder: 'Search records…',
    initialLabel: '',
    debounceMs: 250,
    error: '',
    disabled: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
  select: [option: AsyncSelectOption | null];
}>();

const rootRef = ref<HTMLElement | null>(null);
const open = ref(false);
const query = ref('');
const selectedLabel = ref(props.initialLabel);
const options = ref<AsyncSelectOption[]>([]);
const loading = ref(false);
const activeIndex = ref(0);
let timer: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.initialLabel,
  (val) => {
    if (val && !selectedLabel.value) selectedLabel.value = val;
  }
);

async function runSearch(term: string) {
  loading.value = true;
  try {
    options.value = await props.onSearch(term);
    activeIndex.value = 0;
  } finally {
    loading.value = false;
  }
}

function scheduleSearch(term: string) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    void runSearch(term);
  }, props.debounceMs);
}

function openMenu() {
  if (props.disabled) return;
  open.value = true;
  void runSearch(query.value);
}

function selectOption(opt: AsyncSelectOption) {
  selectedLabel.value = opt.label;
  query.value = '';
  open.value = false;
  emit('update:modelValue', opt.value);
  emit('select', opt);
}

function clearSelection() {
  selectedLabel.value = '';
  query.value = '';
  emit('update:modelValue', null);
  emit('select', null);
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value) return;
  if (e.key === 'Escape') {
    open.value = false;
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    activeIndex.value = Math.min(options.value.length - 1, activeIndex.value + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIndex.value = Math.max(0, activeIndex.value - 1);
  } else if (e.key === 'Enter' && options.value[activeIndex.value]) {
    e.preventDefault();
    selectOption(options.value[activeIndex.value]);
  }
}

function onDocumentPointerDown(e: PointerEvent) {
  if (!open.value || !rootRef.value) return;
  if (!rootRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', onDocumentPointerDown);
  }
});

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
  if (typeof document !== 'undefined') {
    document.removeEventListener('pointerdown', onDocumentPointerDown);
  }
});
</script>

<template>
  <div ref="rootRef" class="relative flex flex-col gap-1.5" @keydown="onKeydown">
    <label v-if="label" class="text-foreground text-xs font-medium">{{ label }}</label>
    <div
      class="bg-input flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-sm transition-colors"
      :class="error ? 'border-danger' : 'border-border focus-within:border-primary'"
    >
      <button
        type="button"
        :disabled="disabled"
        class="flex flex-1 items-center justify-between text-left outline-none disabled:opacity-50"
        @click="open ? (open = false) : openMenu()"
      >
        <span :class="selectedLabel ? 'text-foreground' : 'text-muted'">
          {{ selectedLabel || placeholder }}
        </span>
      </button>
      <button
        v-if="modelValue && !disabled"
        type="button"
        aria-label="Clear selection"
        class="text-muted hover:text-foreground"
        @click.stop="clearSelection"
      >
        <X class="h-3.5 w-3.5" />
      </button>
      <ChevronDown class="text-muted h-4 w-4" />
    </div>

    <div
      v-if="open"
      class="border-border bg-card absolute top-full z-40 mt-1 w-full rounded-[var(--radius-md)] border p-2 shadow-lg"
    >
      <div
        class="border-border bg-input mb-2 flex items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5"
      >
        <Search class="text-muted h-3.5 w-3.5" />
        <input
          v-model="query"
          type="text"
          :placeholder="placeholder"
          class="text-foreground w-full bg-transparent text-xs outline-none"
          @input="scheduleSearch(query)"
        />
        <Loader2 v-if="loading" class="text-primary h-3.5 w-3.5 animate-spin" />
      </div>

      <div class="max-h-56 overflow-y-auto">
        <div v-if="!loading && options.length === 0" class="text-muted px-2.5 py-4 text-center text-xs">
          No matching records
        </div>
        <button
          v-for="(opt, idx) in options"
          :key="opt.value"
          type="button"
          class="flex w-full flex-col rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs transition-colors"
          :class="idx === activeIndex ? 'bg-primary/12 text-primary' : 'text-foreground hover:bg-subtle'"
          @click="selectOption(opt)"
        >
          <span class="font-medium">{{ opt.label }}</span>
          <span v-if="opt.subtitle" class="text-muted text-[11px]">
            {{ opt.subtitle }}
          </span>
        </button>
      </div>
    </div>

    <p v-if="error" class="text-danger text-xs">{{ error }}</p>
  </div>
</template>
