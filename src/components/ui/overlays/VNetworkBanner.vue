<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useOnline, useTimeoutFn } from '@vueuse/core';
import { Wifi, WifiOff } from '@lucide/vue';

const online = useOnline();
const isOffline = computed(() => !online.value);
const reconnected = ref(false);

const { start: startHideTimer, stop: stopHideTimer } = useTimeoutFn(
  () => {
    reconnected.value = false;
  },
  3000,
  { immediate: false }
);

watch(online, (nowOnline, wasOnline) => {
  if (!nowOnline) {
    stopHideTimer();
    reconnected.value = false;
  } else if (wasOnline === false) {
    reconnected.value = true;
    startHideTimer();
  }
});
</script>

<template>
  <div
    v-if="isOffline || reconnected"
    role="status"
    class="vexa-no-print bg-card fixed bottom-4 left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-lg"
    :class="isOffline ? 'border-warning text-warning' : 'border-success text-success'"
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
