<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Printer, Loader2 } from '@lucide/vue';
import { renderPdfPageToCanvas } from '@/utils/pdf';

const props = withDefaults(
  defineProps<{
    source: string | Uint8Array | ArrayBuffer;
    title?: string;
    initialScale?: number;
  }>(),
  {
    title: 'Document Preview',
    initialScale: 1.25
  }
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const page = ref(1);
const totalPages = ref(1);
const scale = ref(props.initialScale);
const loading = ref(false);
const errorText = ref('');

async function renderCurrent() {
  if (!canvasRef.value || !props.source) return;
  loading.value = true;
  errorText.value = '';
  try {
    const res = await renderPdfPageToCanvas(props.source, canvasRef.value, page.value, scale.value);
    totalPages.value = res.totalPages;
  } catch (err) {
    errorText.value = err instanceof Error ? err.message : 'Unable to render PDF document.';
  } finally {
    loading.value = false;
  }
}

function printDoc() {
  if (typeof window !== 'undefined') window.print();
}

onMounted(renderCurrent);
watch(() => [props.source, page.value, scale.value], renderCurrent);
</script>

<template>
  <div
    class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)]"
  >
    <div
      class="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] px-3.5 py-2"
    >
      <span class="text-xs font-semibold text-[var(--text-primary)]">{{ title }}</span>
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <button
          type="button"
          aria-label="Previous page"
          :disabled="page <= 1 || loading"
          class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)] disabled:opacity-40"
          @click="page = Math.max(1, page - 1)"
        >
          <ChevronLeft class="h-3.5 w-3.5" />
        </button>
        <span class="px-1 font-mono text-[11px] text-[var(--text-muted)]">
          {{ page }} / {{ totalPages }}
        </span>
        <button
          type="button"
          aria-label="Next page"
          :disabled="page >= totalPages || loading"
          class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)] disabled:opacity-40"
          @click="page = Math.min(totalPages, page + 1)"
        >
          <ChevronRight class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          class="ml-1 rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)]"
          @click="scale = Math.max(0.6, +(scale - 0.2).toFixed(2))"
        >
          <ZoomOut class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          class="rounded border border-[var(--border-color)] p-1 text-[var(--text-primary)]"
          @click="scale = Math.min(2.4, +(scale + 0.2).toFixed(2))"
        >
          <ZoomIn class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          class="ml-1 inline-flex items-center gap-1 rounded bg-[var(--primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary-foreground)]"
          @click="printDoc"
        >
          <Printer class="h-3 w-3" />
          Print
        </button>
      </div>
    </div>

    <div
      class="relative flex min-h-[280px] items-center justify-center overflow-auto bg-[var(--bg-input)] p-4"
    >
      <Loader2 v-if="loading" class="absolute h-6 w-6 animate-spin text-[var(--primary)]" />
      <p v-if="errorText" class="text-xs text-[var(--danger)]">{{ errorText }}</p>
      <canvas v-else ref="canvasRef" class="max-w-full rounded shadow-sm" />
    </div>
  </div>
</template>
