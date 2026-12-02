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
  <div class="border-border bg-subtle overflow-hidden rounded-lg border">
    <div
      v-if="label || copyable"
      class="border-border bg-card flex items-center justify-between gap-2 border-b px-3 py-2"
    >
      <span v-if="label" class="text-muted text-[11px] font-semibold tracking-wider uppercase">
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
