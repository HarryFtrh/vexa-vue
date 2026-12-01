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
    class="flex flex-wrap items-center gap-1"
    :class="variant === 'underline' ? 'border-b' : 'border-b pb-2'"
    style="border-color: var(--border-color)"
  >
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === item.value"
      :disabled="item.disabled"
      class="vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
      :class="variant === 'underline' ? '-mb-px border-b-2 px-3 py-2' : 'rounded-md px-3 py-1.5'"
      :style="
        variant === 'underline'
          ? modelValue === item.value
            ? { borderColor: 'var(--primary)', color: 'var(--primary)' }
            : { borderColor: 'transparent', color: 'var(--text-secondary)' }
          : modelValue === item.value
            ? {
                background: 'var(--primary-gradient)',
                color: 'var(--primary-foreground)',
                boxShadow: 'var(--shadow-primary)'
              }
            : { color: 'var(--text-secondary)' }
      "
      @click="emit('update:modelValue', item.value)"
    >
      <span>{{ item.label }}</span>
      <span
        v-if="item.badge !== undefined"
        class="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
        :style="
          variant === 'pill' && modelValue === item.value
            ? { backgroundColor: 'rgba(255,255,255,0.2)', color: 'var(--primary-foreground)' }
            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }
        "
      >
        {{ item.badge }}
      </span>
    </button>
  </div>
</template>
