<script setup lang="ts">
import VCopyButton from '../primitives/VCopyButton.vue';

withDefaults(
  defineProps<{
    code: string;
    label?: string;
    copyable?: boolean;
    maxHeight?: string;
  }>(),
  { label: '', copyable: true, maxHeight: '280px' }
);
</script>

<template>
  <div
    class="overflow-hidden rounded-lg border"
    style="border-color: var(--border-color); background-color: var(--bg-subtle)"
  >
    <div
      v-if="label || copyable"
      class="flex items-center justify-between gap-2 border-b px-3 py-2"
      style="border-color: var(--border-color); background-color: var(--bg-card)"
    >
      <span
        v-if="label"
        class="text-[11px] font-semibold tracking-wider uppercase"
        style="color: var(--text-muted)"
      >
        {{ label }}
      </span>
      <span v-else />
      <VCopyButton v-if="copyable" :value="code" size="xs" variant="ghost" />
    </div>
    <pre
      class="overflow-auto p-3 font-mono text-[11px] leading-relaxed"
      :style="{ maxHeight, color: 'var(--text-primary)' }"
    ><code>{{ code }}</code></pre>
  </div>
</template>
