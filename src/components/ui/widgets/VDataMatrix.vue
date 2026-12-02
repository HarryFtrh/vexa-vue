<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    /** Encoded value, e.g. GS1 string `(01)08991234567890(17)271231(10)BATCH01`. */
    value: string;
    /** Barcode symbology (`gs1datamatrix`, `datamatrix`, `gs1-128`, `pdf417`). */
    bcid?: 'gs1datamatrix' | 'datamatrix' | 'gs1-128' | 'pdf417';
    scale?: number;
    includeText?: boolean;
    label?: string;
  }>(),
  {
    bcid: 'gs1datamatrix',
    scale: 3,
    includeText: false,
    label: ''
  }
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const errorText = ref('');

async function renderMatrix() {
  if (!canvasRef.value || !props.value.trim()) return;
  errorText.value = '';
  try {
    const bwipjs = await import('bwip-js/browser');
    bwipjs.toCanvas(canvasRef.value, {
      bcid: props.bcid,
      text: props.value,
      scale: props.scale,
      includetext: props.includeText,
      textxalign: 'center'
    });
  } catch (err) {
    errorText.value = err instanceof Error ? err.message : 'Unable to render 2D barcode.';
  }
}

onMounted(renderMatrix);
watch(() => [props.value, props.bcid, props.scale, props.includeText], renderMatrix);
</script>

<template>
  <div
    class="inline-flex max-w-full flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--white)] p-3 text-[var(--zinc-900)]"
  >
    <canvas ref="canvasRef" class="max-w-full" :aria-label="label || value" />
    <span v-if="label" class="font-mono text-[11px] font-medium text-[var(--zinc-800)]">{{ label }}</span>
    <span v-if="errorText" class="text-[11px] text-[var(--danger)]">{{ errorText }}</span>
  </div>
</template>
