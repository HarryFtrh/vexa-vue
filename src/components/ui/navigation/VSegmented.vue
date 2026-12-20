<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';

type SegmentedOption = string | { value: string; label: string };

const props = withDefaults(
  defineProps<{
    options: SegmentedOption[];
    modelValue: string;
    size?: 'xs' | 'sm';
    accent?: boolean;
  }>(),
  { size: 'xs', accent: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();

const normalized = computed(() =>
  props.options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt))
);

const containerEl = ref<HTMLElement | null>(null);
const indicatorStyle = ref<Record<string, string>>({});
const indicatorReady = ref(false);

const updateIndicator = () => {
  const container = containerEl.value;
  if (!container) return;
  const idx = normalized.value.findIndex((o) => o.value === props.modelValue);
  const buttons = container.querySelectorAll<HTMLButtonElement>('button[data-seg-item]');
  const activeBtn = buttons[idx];
  if (!activeBtn || (activeBtn.offsetWidth === 0 && activeBtn.offsetHeight === 0)) {
    indicatorReady.value = false;
    return;
  }
  indicatorReady.value = true;
  indicatorStyle.value = {
    transform: `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`,
    width: `${activeBtn.offsetWidth}px`,
    height: `${activeBtn.offsetHeight}px`
  };
};

onMounted(() => nextTick(updateIndicator));
useResizeObserver(containerEl, updateIndicator);

watch(
  () => [props.modelValue, normalized.value.length, props.size, props.accent],
  () => nextTick(updateIndicator)
);
</script>

<template>
  <div
    ref="containerEl"
    role="group"
    class="vexa-no-scrollbar border-border bg-subtle relative inline-flex max-w-full flex-nowrap overflow-x-auto rounded-lg border p-0.5"
    :class="size === 'xs' ? 'text-[11px]' : 'text-xs'"
  >
    <span
      v-if="indicatorReady"
      aria-hidden="true"
      class="vexa-morph-pill pointer-events-none absolute top-0 left-0 rounded-md"
      :class="accent ? 'bg-primary-gradient shadow-brand' : 'bg-card ring-border-strong shadow-xs ring-1'"
      :style="indicatorStyle"
    />
    <button
      v-for="opt in normalized"
      :key="opt.value"
      data-seg-item
      type="button"
      :aria-pressed="modelValue === opt.value"
      class="vexa-btn-press vexa-focus-ring relative z-[1] shrink-0 cursor-pointer rounded-md font-medium whitespace-nowrap transition-colors duration-150"
      :class="[
        size === 'xs' ? 'px-2.5 py-1' : 'px-3 py-1.5',
        modelValue === opt.value
          ? indicatorReady
            ? accent
              ? 'text-primary-foreground'
              : 'text-foreground'
            : accent
              ? 'bg-primary-gradient text-primary-foreground shadow-brand'
              : 'bg-card text-foreground ring-border-strong shadow-xs ring-1'
          : 'text-muted hover:text-foreground'
      ]"
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
