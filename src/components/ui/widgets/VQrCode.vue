<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import QRCode from 'qrcode';

const props = withDefaults(
  defineProps<{
    value: string;
    size?: number;
    caption?: string;
  }>(),
  {
    size: 136,
    caption: ''
  }
);

const canvasEl = ref<HTMLCanvasElement | null>(null);

const renderQr = async () => {
  if (!canvasEl.value || !props.value) return;
  await QRCode.toCanvas(canvasEl.value, props.value, {
    width: props.size,
    margin: 1,
    color: { dark: '#1f232e', light: '#ffffff' }
  });
};

onMounted(renderQr);
watch(() => [props.value, props.size], renderQr);
</script>

<template>
  <div class="inline-flex flex-col items-center gap-1.5">
    <div class="inline-flex rounded-xl border bg-white p-2.5" style="border-color: var(--border-color)">
      <canvas ref="canvasEl" :width="size" :height="size" class="block rounded" />
    </div>
    <span v-if="caption" class="font-mono text-[10px]" style="color: var(--text-muted)">
      {{ caption }}
    </span>
  </div>
</template>
