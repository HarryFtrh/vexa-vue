<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Command } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    code: string;
    badge: string;
    title: string;
    description: string;
    illustration?: string;
    illustrationAlt?: string;
    tone?: 'primary' | 'warning' | 'danger';
    actionLabel?: string;
    actionTo?: string;
  }>(),
  {
    illustration: '',
    illustrationAlt: '',
    tone: 'primary',
    actionLabel: 'Back to Dashboard',
    actionTo: '/dashboards/analytics'
  }
);

const toneStyle = computed(() => {
  if (props.tone === 'danger') {
    return { background: 'var(--danger-soft)', color: 'var(--danger)' };
  }
  if (props.tone === 'warning') {
    return { background: 'var(--warning-soft)', color: 'var(--warning)' };
  }
  return { background: 'var(--primary-soft)', color: 'var(--primary)' };
});
</script>

<template>
  <div
    class="flex min-h-screen flex-col items-center justify-center p-6 sm:p-10"
    style="background-color: var(--bg-body); color: var(--text-primary)"
  >
    <div class="vexa-page-enter w-full max-w-4xl space-y-5">
      <!-- Quiet Top Brand Bar -->
      <div class="flex items-center justify-between px-1">
        <router-link to="/dashboards/analytics" class="inline-flex items-center gap-2">
          <span
            class="flex h-7 w-7 items-center justify-center rounded-lg"
            style="background-color: var(--primary); color: var(--primary-foreground)"
          >
            <Command :size="14" />
          </span>
          <span class="text-sm font-bold tracking-tight">Vexa</span>
        </router-link>
        <span class="font-mono text-[11px]" style="color: var(--text-muted)">
          HTTP {{ code }} &middot; {{ badge }}
        </span>
      </div>

      <!-- Editorial 2-Column Studio Card -->
      <div class="vexa-card grid grid-cols-1 overflow-hidden md:grid-cols-12">
        <!-- Left Artwork Panel -->
        <div
          class="relative flex items-center justify-center border-b md:col-span-6 md:border-r md:border-b-0"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <img
            v-if="illustration"
            :src="illustration"
            :alt="illustrationAlt || title"
            class="aspect-[4/3] h-full w-full object-cover"
          />
          <div v-else class="flex flex-col items-center justify-center p-12">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl" :style="toneStyle">
              <slot name="icon" />
            </div>
          </div>
        </div>

        <!-- Right Copy & Actions Panel -->
        <div class="flex flex-col justify-center p-8 sm:p-10 md:col-span-6">
          <div
            class="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            :style="toneStyle"
          >
            <slot name="icon" />
            <span>{{ badge }}</span>
          </div>

          <p class="font-mono-num mt-4 text-5xl leading-none font-bold tracking-tight">
            {{ code }}
          </p>
          <h1 class="mt-3 text-xl font-bold tracking-tight">{{ title }}</h1>
          <p class="mt-2 text-sm leading-relaxed" style="color: var(--text-secondary)">
            {{ description }}
          </p>

          <slot />

          <div v-if="actionLabel || $slots.actions" class="mt-7 flex flex-wrap items-center gap-2.5">
            <router-link
              v-if="actionLabel"
              :to="actionTo"
              class="vexa-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
            >
              <ArrowLeft :size="14" /> {{ actionLabel }}
            </router-link>
            <slot name="actions" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
