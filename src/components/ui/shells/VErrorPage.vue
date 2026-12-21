<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Command } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    code: string;
    badge?: string;
    title: string;
    description: string;
    illustration?: string;
    illustrationAlt?: string;
    tone?: 'primary' | 'warning' | 'danger';
    actionLabel?: string;
    actionTo?: string;
  }>(),
  {
    badge: '',
    illustration: '',
    illustrationAlt: '',
    tone: 'primary',
    actionLabel: 'Back to Dashboard',
    actionTo: '/dashboards/analytics'
  }
);

const toneClass = computed(() => {
  if (props.tone === 'danger') return 'bg-danger-soft text-danger border border-danger/20';
  if (props.tone === 'warning') return 'bg-warning-soft text-warning border border-warning/20';
  return 'bg-primary-soft text-primary border border-primary/20';
});

const resolvedIllustration = computed(() =>
  props.illustration.startsWith('/')
    ? `${import.meta.env.BASE_URL}${props.illustration.slice(1)}`
    : props.illustration
);
</script>

<template>
  <div
    class="vexa-auth-mesh text-foreground flex min-h-screen flex-col items-center justify-center p-6 sm:p-10"
  >
    <div class="vexa-page-enter w-full max-w-4xl space-y-5">
      <!-- Quiet Top Brand Bar -->
      <div class="flex items-center justify-between px-1">
        <router-link to="/dashboards/analytics" class="inline-flex items-center gap-2.5">
          <span
            class="bg-primary-gradient text-primary-foreground shadow-brand flex h-8 w-8 items-center justify-center rounded-xl"
          >
            <Command :size="15" />
          </span>
          <span class="text-sm font-bold tracking-tight">Vexa</span>
        </router-link>
        <span
          class="border-border/80 bg-card/80 text-muted rounded-full border px-2.5 py-1 font-mono text-[11px] backdrop-blur-sm"
        >
          HTTP {{ code }}<template v-if="badge"> &middot; {{ badge }}</template>
        </span>
      </div>

      <!-- Editorial 2-Column Studio Card -->
      <div class="vexa-card grid grid-cols-1 overflow-hidden rounded-2xl shadow-2xl md:grid-cols-12">
        <!-- Left Artwork Panel -->
        <div
          class="border-border/70 bg-subtle/60 relative flex items-center justify-center border-b md:col-span-6 md:border-r md:border-b-0"
        >
          <img
            v-if="illustration"
            :src="resolvedIllustration"
            :alt="illustrationAlt || title"
            class="aspect-[4/3] h-full w-full object-cover"
          />
          <div v-else class="flex flex-col items-center justify-center p-12">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl" :class="toneClass">
              <slot name="icon" />
            </div>
          </div>
        </div>

        <!-- Right Copy & Actions Panel -->
        <div class="flex flex-col justify-center p-8 sm:p-10 md:col-span-6">
          <div
            v-if="badge"
            class="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            :class="toneClass"
          >
            <slot name="icon" />
            <span>{{ badge }}</span>
          </div>

          <p
            class="font-mono-num text-foreground mt-4 text-5xl leading-none font-extrabold tracking-tight sm:text-6xl"
          >
            {{ code }}
          </p>
          <h1 class="mt-3 text-xl font-bold tracking-tight">{{ title }}</h1>
          <p class="text-secondary mt-2 text-sm leading-relaxed">
            {{ description }}
          </p>

          <slot />

          <div v-if="actionLabel || $slots.actions" class="mt-7 flex flex-wrap items-center gap-2.5">
            <router-link
              v-if="actionLabel"
              :to="actionTo"
              class="vexa-btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
            >
              <ArrowLeft :size="15" /> {{ actionLabel }}
            </router-link>
            <slot name="actions" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
