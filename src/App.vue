<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { startAutoTranslate } from '@/utils/theme';
import { loadLocale } from '@/sdk/client';
import DashboardLayout from '@/layouts/DashboardLayout.vue';
import VDialogHost from '@/components/ui/overlays/VDialogHost.vue';
import VNetworkBanner from '@/components/ui/overlays/VNetworkBanner.vue';
import VToaster from '@/components/ui/overlays/VToaster.vue';
import { useTheme } from '@/composables/useTheme';

useTheme();
const route = useRoute();
const isBlank = computed(() => route.meta.layout === 'blank');

let stopI18n: (() => void) | null = null;
onMounted(() => {
  stopI18n = startAutoTranslate(loadLocale());
});
onUnmounted(() => {
  stopI18n?.();
});
</script>

<template>
  <router-view v-if="isBlank" />
  <DashboardLayout v-else>
    <router-view />
  </DashboardLayout>
  <VToaster />
  <VDialogHost />
  <VNetworkBanner />
</template>
