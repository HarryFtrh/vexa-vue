<script setup lang="ts">
import { ChevronRight, Home } from '@lucide/vue';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

withDefaults(
  defineProps<{
    items: BreadcrumbItem[];
    homeTo?: string;
    showHome?: boolean;
  }>(),
  { homeTo: '/dashboards/analytics', showHome: true }
);
</script>

<template>
  <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs">
    <router-link
      v-if="showHome"
      :to="homeTo"
      class="flex items-center transition hover:opacity-80"
      style="color: var(--text-muted)"
      aria-label="Home"
    >
      <Home :size="13" :stroke-width="1.75" />
    </router-link>
    <template v-for="(item, idx) in items" :key="`${item.label}-${idx}`">
      <ChevronRight
        v-if="showHome || idx > 0"
        :size="12"
        class="shrink-0 opacity-50"
        style="color: var(--text-muted)"
      />
      <router-link
        v-if="item.to && idx < items.length - 1"
        :to="item.to"
        class="font-medium transition hover:underline"
        style="color: var(--text-secondary)"
      >
        {{ item.label }}
      </router-link>
      <span
        v-else
        class="truncate"
        :class="idx === items.length - 1 ? 'font-semibold' : 'font-medium'"
        :style="{ color: idx === items.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)' }"
      >
        {{ item.label }}
      </span>
    </template>
  </nav>
</template>
