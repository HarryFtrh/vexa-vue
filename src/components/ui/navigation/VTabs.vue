<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';

export interface VTabItem {
  value: string;
  label: string;
  badge?: string | number;
  icon?: Component;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    modelValue: string;
    items: VTabItem[];
    variant?: 'pill' | 'underline';
    orientation?: 'horizontal' | 'vertical';
    grow?: boolean;
  }>(),
  {
    variant: 'pill',
    orientation: 'horizontal',
    grow: false
  }
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const tablistEl = ref<HTMLElement | null>(null);
const indicatorStyle = ref<Record<string, string>>({});
const indicatorReady = ref(false);
let resizeObserver: ResizeObserver | null = null;

const updateIndicator = () => {
  const container = tablistEl.value;
  if (!container) return;
  const activeIdx = props.items.findIndex((i) => i.value === props.modelValue);
  const buttons = container.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
  const activeBtn = buttons[activeIdx];
  if (!activeBtn || (activeBtn.offsetWidth === 0 && activeBtn.offsetHeight === 0)) {
    indicatorReady.value = false;
    return;
  }
  indicatorReady.value = true;
  if (props.variant === 'pill') {
    indicatorStyle.value = {
      transform: `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`,
      width: `${activeBtn.offsetWidth}px`,
      height: `${activeBtn.offsetHeight}px`
    };
  } else if (props.orientation === 'vertical') {
    indicatorStyle.value = {
      transform: `translate3d(0, ${activeBtn.offsetTop}px, 0)`,
      height: `${activeBtn.offsetHeight}px`,
      width: '2px'
    };
  } else {
    indicatorStyle.value = {
      transform: `translate3d(${activeBtn.offsetLeft}px, 0, 0)`,
      width: `${activeBtn.offsetWidth}px`,
      height: '2px'
    };
  }
};

onMounted(() => {
  nextTick(updateIndicator);
  if (typeof ResizeObserver !== 'undefined' && tablistEl.value) {
    resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(tablistEl.value);
  }
});

onBeforeUnmount(() => resizeObserver?.disconnect());

watch(
  () => [props.modelValue, props.items.length, props.variant, props.orientation, props.grow],
  () => nextTick(updateIndicator)
);

const focusAndSelect = (index: number) => {
  const target = props.items[index];
  if (!target || target.disabled) return;
  emit('update:modelValue', target.value);
  const buttons = tablistEl.value?.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
  buttons?.[index]?.focus();
};

const onKeydown = (e: KeyboardEvent, currentIdx: number) => {
  const enabledIndices = props.items
    .map((item, idx) => (item.disabled ? -1 : idx))
    .filter((idx) => idx !== -1);
  if (enabledIndices.length === 0) return;

  const nextKey = props.orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
  const prevKey = props.orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  const pos = enabledIndices.indexOf(currentIdx);

  if (e.key === nextKey) {
    e.preventDefault();
    focusAndSelect(enabledIndices[(pos + 1) % enabledIndices.length]);
  } else if (e.key === prevKey) {
    e.preventDefault();
    focusAndSelect(enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]);
  } else if (e.key === 'Home') {
    e.preventDefault();
    focusAndSelect(enabledIndices[0]);
  } else if (e.key === 'End') {
    e.preventDefault();
    focusAndSelect(enabledIndices[enabledIndices.length - 1]);
  }
};
</script>

<template>
  <div
    ref="tablistEl"
    role="tablist"
    :aria-orientation="orientation"
    class="vexa-no-scrollbar relative"
    :class="[
      orientation === 'vertical'
        ? variant === 'underline'
          ? 'border-border flex flex-col gap-0.5 border-l'
          : 'bg-subtle border-border flex flex-col gap-1 rounded-lg border p-1'
        : variant === 'underline'
          ? 'border-border flex flex-nowrap items-center gap-1 overflow-x-auto border-b'
          : grow
            ? 'bg-subtle border-border flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border p-1'
            : 'bg-subtle border-border inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border p-1'
    ]"
  >
    <!-- Smooth Sliding Active Indicator -->
    <span
      v-if="indicatorReady"
      aria-hidden="true"
      class="pointer-events-none absolute transition-all duration-200 ease-out"
      :class="
        variant === 'underline'
          ? orientation === 'vertical'
            ? 'bg-primary top-0 -left-px rounded-full'
            : 'bg-primary bottom-0 left-0 rounded-full'
          : 'bg-primary-gradient shadow-brand top-0 left-0 rounded-md'
      "
      :style="indicatorStyle"
    />

    <button
      v-for="(item, idx) in items"
      :key="item.value"
      type="button"
      role="tab"
      :tabindex="modelValue === item.value ? 0 : -1"
      :aria-selected="modelValue === item.value"
      :disabled="item.disabled"
      class="vexa-btn-press vexa-focus-ring relative z-[1] inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45"
      :class="[
        grow && orientation === 'horizontal' ? 'flex-1 justify-center' : '',
        orientation === 'vertical' ? 'w-full justify-start text-left' : '',
        variant === 'underline'
          ? orientation === 'vertical'
            ? [
                '-ml-px rounded-r-md border-l-2 px-3.5 py-2',
                modelValue === item.value
                  ? indicatorReady
                    ? 'text-primary border-transparent'
                    : 'border-primary text-primary'
                  : 'text-secondary hover:text-foreground hover:bg-subtle/60 border-transparent'
              ]
            : [
                '-mb-px rounded-t-md border-b-2 px-3.5 py-2.5',
                modelValue === item.value
                  ? indicatorReady
                    ? 'text-primary border-transparent'
                    : 'border-primary text-primary'
                  : 'text-secondary hover:text-foreground hover:bg-subtle/60 border-transparent'
              ]
          : [
              'rounded-md px-3 py-1.5',
              modelValue === item.value
                ? indicatorReady
                  ? 'text-primary-foreground'
                  : 'bg-primary-gradient text-primary-foreground shadow-brand'
                : 'text-secondary hover:text-foreground hover:bg-card/70'
            ]
      ]"
      @click="emit('update:modelValue', item.value)"
      @keydown="onKeydown($event, idx)"
    >
      <component :is="item.icon" v-if="item.icon" :size="14" class="shrink-0" />
      <span>{{ item.label }}</span>
      <span
        v-if="item.badge !== undefined"
        class="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold transition-colors"
        :class="[
          orientation === 'vertical' ? 'ml-auto' : '',
          modelValue === item.value
            ? variant === 'pill'
              ? 'text-primary-foreground bg-white/20'
              : 'bg-primary-soft text-primary'
            : 'bg-card text-muted'
        ]"
      >
        {{ item.badge }}
      </span>
    </button>
  </div>
</template>
