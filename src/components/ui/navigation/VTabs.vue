<script setup lang="ts">
interface VTabItem {
  value: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

withDefaults(
  defineProps<{
    modelValue: string;
    items: VTabItem[];
    variant?: 'pill' | 'underline';
  }>(),
  { variant: 'pill' }
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <div
    role="tablist"
    class="border-border flex flex-wrap items-center gap-1"
    :class="variant === 'underline' ? 'border-b' : 'border-b pb-2'"
  >
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === item.value"
      :disabled="item.disabled"
      class="vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
      :class="[
        variant === 'underline'
          ? [
              '-mb-px border-b-2 px-3 py-2',
              modelValue === item.value ? 'border-primary text-primary' : 'text-secondary border-transparent'
            ]
          : [
              'rounded-md px-3 py-1.5',
              modelValue === item.value
                ? 'bg-primary-gradient text-primary-foreground shadow-brand'
                : 'text-secondary'
            ]
      ]"
      @click="emit('update:modelValue', item.value)"
    >
      <span>{{ item.label }}</span>
      <span
        v-if="item.badge !== undefined"
        class="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
        :class="
          variant === 'pill' && modelValue === item.value
            ? 'text-primary-foreground bg-white/20'
            : 'bg-subtle text-muted'
        "
      >
        {{ item.badge }}
      </span>
    </button>
  </div>
</template>
