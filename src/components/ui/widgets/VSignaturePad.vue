<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import SignaturePad from 'signature_pad';
import { Download, Eraser, Undo2 } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    height?: number;
    disabled?: boolean;
  }>(),
  {
    modelValue: '',
    label: 'Digital Signature',
    height: 160,
    disabled: false
  }
);

const emit = defineEmits<{ 'update:modelValue': [dataUrl: string] }>();

const canvasEl = ref<HTMLCanvasElement | null>(null);
const isEmpty = ref(true);
let pad: SignaturePad | null = null;
let ro: ResizeObserver | null = null;
let mo: MutationObserver | null = null;

const resolvePenColor = () =>
  typeof window !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#1f232e'
    : '#1f232e';

const resizeCanvas = () => {
  const canvas = canvasEl.value;
  if (!canvas || !pad) return;
  const data = pad.toData();
  const ratio = Math.max(window.devicePixelRatio || 1, 1);
  canvas.width = canvas.offsetWidth * ratio;
  canvas.height = props.height * ratio;
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.scale(ratio, ratio);
  pad.clear();
  if (data.length > 0) {
    pad.fromData(data);
    isEmpty.value = false;
  }
};

const syncOutput = () => {
  if (!pad) return;
  isEmpty.value = pad.isEmpty();
  emit('update:modelValue', isEmpty.value ? '' : pad.toDataURL('image/png'));
};

const undo = () => {
  if (!pad) return;
  const data = pad.toData();
  if (data.length === 0) return;
  data.pop();
  pad.fromData(data);
  syncOutput();
};

const clear = () => {
  if (!pad) return;
  pad.clear();
  syncOutput();
};

const downloadPng = () => {
  if (!pad || pad.isEmpty()) return;
  const a = document.createElement('a');
  a.href = pad.toDataURL('image/png');
  a.download = 'vexa-signature.png';
  a.click();
};

onMounted(() => {
  if (!canvasEl.value) return;
  pad = new SignaturePad(canvasEl.value, {
    penColor: resolvePenColor(),
    minWidth: 1.2,
    maxWidth: 2.6
  });
  if (props.disabled) pad.off();
  pad.addEventListener('endStroke', syncOutput);
  resizeCanvas();

  ro = new ResizeObserver(resizeCanvas);
  ro.observe(canvasEl.value);

  mo = new MutationObserver(() => {
    if (pad) pad.penColor = resolvePenColor();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
});

onUnmounted(() => {
  ro?.disconnect();
  mo?.disconnect();
  pad?.removeEventListener('endStroke', syncOutput);
  pad?.off();
  pad = null;
});
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between gap-2">
      <span v-if="label" class="text-xs font-semibold">{{ label }}</span>
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
          style="border-color: var(--border-color); color: var(--text-secondary)"
          :disabled="isEmpty || disabled"
          @click="undo"
        >
          <Undo2 :size="12" /> Undo
        </button>
        <button
          type="button"
          class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
          style="border-color: var(--border-color); color: var(--text-secondary)"
          :disabled="isEmpty || disabled"
          @click="clear"
        >
          <Eraser :size="12" /> Clear
        </button>
        <button
          type="button"
          class="vexa-table-row inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium disabled:opacity-40"
          style="border-color: var(--border-color); color: var(--text-secondary)"
          :disabled="isEmpty || disabled"
          @click="downloadPng"
        >
          <Download :size="12" /> PNG
        </button>
      </div>
    </div>

    <div
      class="relative overflow-hidden rounded-lg border border-dashed"
      style="border-color: var(--border-strong); background-color: var(--bg-input)"
    >
      <canvas ref="canvasEl" class="block w-full touch-none" :style="{ height: `${height}px` }" />
      <span
        v-if="isEmpty"
        class="pointer-events-none absolute inset-0 flex items-center justify-center text-xs"
        style="color: var(--text-muted)"
      >
        Sign here with mouse or touch
      </span>
    </div>
  </div>
</template>
