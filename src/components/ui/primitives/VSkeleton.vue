<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'text' | 'card' | 'avatar' | 'rect';
    lines?: number;
    height?: string;
  }>(),
  { variant: 'text', lines: 3, height: '120px' }
);
</script>

<template>
  <div v-if="variant === 'avatar'" class="vexa-skeleton h-9 w-9 shrink-0 rounded-full" />
  <div v-else-if="variant === 'rect'" class="vexa-skeleton w-full rounded-lg" :style="{ height }" />
  <div v-else-if="variant === 'card'" class="vexa-card space-y-3 p-5">
    <div class="vexa-skeleton h-3 w-24" />
    <div class="vexa-skeleton h-7 w-32" />
    <div class="vexa-skeleton h-2.5 w-40" />
  </div>
  <div v-else class="space-y-2">
    <div
      v-for="n in lines"
      :key="n"
      class="vexa-skeleton h-3"
      :style="{ width: n === lines ? '65%' : '100%' }"
    />
  </div>
</template>
