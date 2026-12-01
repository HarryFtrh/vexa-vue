<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import JsBarcode from 'jsbarcode';

const props = withDefaults(
  defineProps<{
    value: string;
    format?: 'CODE128' | 'EAN13' | 'CODE39' | 'ITF14';
    height?: number;
    width?: number;
    displayValue?: boolean;
  }>(),
  {
    format: 'CODE128',
    height: 44,
    width: 1.6,
    displayValue: true
  }
);

const svgEl = ref<SVGSVGElement | null>(null);

const renderBarcode = () => {
  if (!svgEl.value || !props.value) return;
  try {
    JsBarcode(svgEl.value, props.value, {
      format: props.format,
      height: props.height,
      width: props.width,
      displayValue: props.displayValue,
      fontSize: 11,
      margin: 6,
      background: '#ffffff',
      lineColor: '#1f232e'
    });
  } catch {
    // Fallback gracefully if an invalid format string is passed during typing
  }
};

onMounted(renderBarcode);
watch(() => [props.value, props.format, props.height, props.width, props.displayValue], renderBarcode);
</script>

<template>
  <div
    class="inline-flex items-center justify-center rounded-lg border bg-white px-2 py-1.5"
    style="border-color: var(--border-color)"
  >
    <svg ref="svgEl" class="max-w-full" />
  </div>
</template>
