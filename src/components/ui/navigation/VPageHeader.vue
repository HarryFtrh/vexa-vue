<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    badge?: string;
    live?: boolean;
  }>(),
  { subtitle: '', badge: '', live: false }
);
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <div class="flex items-center gap-2">
        <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
        <span
          v-if="badge"
          class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium"
          :style="
            live
              ? { backgroundColor: 'var(--success-soft)', color: 'var(--success)' }
              : { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
          "
        >
          <span v-if="live" class="vexa-pulse-dot" style="width: 6px; height: 6px" />
          {{ badge }}
        </span>
      </div>
      <p v-if="subtitle" class="mt-0.5 text-xs" style="color: var(--text-muted)">
        {{ subtitle }}
      </p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
