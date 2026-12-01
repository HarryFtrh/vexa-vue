<script setup lang="ts">
import { ref } from 'vue';
import { ChevronDown } from '@lucide/vue';

interface VAccordionItem {
  id?: string;
  title: string;
  content: string;
}

const props = withDefaults(
  defineProps<{
    items: VAccordionItem[];
    multiple?: boolean;
    defaultOpen?: number | number[];
  }>(),
  { multiple: false, defaultOpen: 0 }
);

const initial = (): number[] => {
  if (Array.isArray(props.defaultOpen)) return [...props.defaultOpen];
  return props.defaultOpen >= 0 ? [props.defaultOpen] : [];
};

const openIndexes = ref<number[]>(initial());

const isOpen = (idx: number) => openIndexes.value.includes(idx);

const toggle = (idx: number) => {
  if (isOpen(idx)) {
    openIndexes.value = openIndexes.value.filter((i) => i !== idx);
  } else if (props.multiple) {
    openIndexes.value = [...openIndexes.value, idx];
  } else {
    openIndexes.value = [idx];
  }
};
</script>

<template>
  <div class="space-y-2">
    <div
      v-for="(item, idx) in items"
      :key="item.id ?? item.title"
      class="overflow-hidden rounded-lg border transition-colors"
      style="border-color: var(--border-color); background-color: var(--bg-card)"
    >
      <button
        type="button"
        :aria-expanded="isOpen(idx)"
        class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold"
        @click="toggle(idx)"
      >
        <span>{{ item.title }}</span>
        <ChevronDown
          :size="15"
          class="shrink-0 transition-transform duration-200"
          :class="isOpen(idx) ? 'rotate-180' : ''"
          style="color: var(--text-muted)"
        />
      </button>
      <div class="vexa-nav-accordion" :data-open="isOpen(idx) ? 'true' : 'false'">
        <div>
          <div
            class="border-t px-3.5 py-2.5 text-xs leading-relaxed"
            style="border-color: var(--border-color); color: var(--text-secondary)"
          >
            {{ item.content }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
