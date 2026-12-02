<script setup lang="ts">
import { computed } from 'vue';
import { computeJsonAuditDiff } from '@/utils/auditDiff';

const props = withDefaults(
  defineProps<{
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    title?: string;
  }>(),
  {
    title: 'Audit Trail Diff (Before → After)'
  }
);

const segments = computed(() => computeJsonAuditDiff(props.before, props.after));
</script>

<template>
  <div
    class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]"
  >
    <div class="flex items-center justify-between border-b border-[var(--border-color)] px-3.5 py-2">
      <span class="text-xs font-semibold text-[var(--text-primary)]">{{ title }}</span>
      <div class="flex items-center gap-3 text-[11px]">
        <span class="text-[var(--danger)]">− Removed</span>
        <span class="text-[var(--success)]">+ Added</span>
      </div>
    </div>
    <pre class="max-h-80 overflow-auto p-3 font-mono text-xs leading-relaxed"><template
        v-for="(seg, idx) in segments"
        :key="idx"
      ><span
          :class="
            seg.added
              ? 'block bg-[var(--success-soft)] text-[var(--success)]'
              : seg.removed
                ? 'block bg-[var(--danger-soft)] text-[var(--danger)]'
                : 'text-[var(--text-muted)]'
          "
        >{{ seg.value }}</span></template></pre>
  </div>
</template>
