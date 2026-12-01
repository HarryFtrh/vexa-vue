<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Wifi, WifiOff } from '@lucide/vue';

const isOffline = ref(false);
const reconnected = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

const handleOffline = () => {
  isOffline.value = true;
  reconnected.value = false;
};

const handleOnline = () => {
  if (!isOffline.value) return;
  isOffline.value = false;
  reconnected.value = true;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    reconnected.value = false;
  }, 3000);
};

onMounted(() => {
  isOffline.value = typeof navigator !== 'undefined' ? !navigator.onLine : false;
  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);
});

onUnmounted(() => {
  window.removeEventListener('offline', handleOffline);
  window.removeEventListener('online', handleOnline);
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <div
    v-if="isOffline || reconnected"
    role="status"
    class="vexa-no-print fixed bottom-4 left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-lg"
    :style="
      isOffline
        ? {
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--warning)',
            color: 'var(--warning)'
          }
        : {
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--success)',
            color: 'var(--success)'
          }
    "
  >
    <WifiOff v-if="isOffline" :size="14" />
    <Wifi v-else :size="14" />
    <span>
      {{
        isOffline
          ? 'You are offline — changes are cached locally until connection returns.'
          : 'Connection restored — workspace synced.'
      }}
    </span>
  </div>
</template>
