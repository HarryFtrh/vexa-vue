<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { Camera, CameraOff, ScanLine } from '@lucide/vue';

interface ScannerControls {
  stop: () => void;
}

const props = withDefaults(
  defineProps<{
    label?: string;
    placeholder?: string;
    continuous?: boolean;
  }>(),
  {
    label: 'Barcode / QR Scanner',
    placeholder: 'Scan with USB gun or type code + Enter…',
    continuous: false
  }
);

const emit = defineEmits<{
  scan: [code: string];
  error: [message: string];
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const manualInput = ref('');
const scanning = ref(false);
const lastCode = ref('');
const errorMessage = ref('');
let controls: ScannerControls | null = null;

function handleDetected(code: string) {
  const cleaned = code.trim();
  if (!cleaned) return;
  lastCode.value = cleaned;
  emit('scan', cleaned);
  if (!props.continuous) {
    stopScanner();
  }
}

async function startScanner() {
  if (scanning.value || !videoRef.value) return;
  errorMessage.value = '';
  try {
    const { BrowserMultiFormatReader } = await import('@zxing/browser');
    const reader = new BrowserMultiFormatReader();
    scanning.value = true;
    controls = await reader.decodeFromVideoDevice(undefined, videoRef.value, (result) => {
      if (result) {
        handleDetected(result.getText());
      }
    });
  } catch (err) {
    scanning.value = false;
    const msg = err instanceof Error ? err.message : 'Unable to access camera device.';
    errorMessage.value = msg;
    emit('error', msg);
  }
}

function stopScanner() {
  if (controls) {
    controls.stop();
    controls = null;
  }
  scanning.value = false;
}

function submitManual() {
  if (!manualInput.value.trim()) return;
  handleDetected(manualInput.value);
  manualInput.value = '';
}

onBeforeUnmount(() => {
  stopScanner();
});
</script>

<template>
  <div class="rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
    <div class="mb-3 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <ScanLine class="h-4 w-4 text-[var(--primary)]" />
        <span class="text-sm font-semibold text-[var(--text-primary)]">{{ label }}</span>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
        @click="scanning ? stopScanner() : startScanner()"
      >
        <CameraOff v-if="scanning" class="h-3.5 w-3.5 text-[var(--danger)]" />
        <Camera v-else class="h-3.5 w-3.5 text-[var(--primary)]" />
        <span>{{ scanning ? 'Stop Camera' : 'Start Camera' }}</span>
      </button>
    </div>

    <div
      class="relative mb-3 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)]"
    >
      <video
        ref="videoRef"
        class="h-48 w-full object-cover"
        :class="{ 'opacity-30': !scanning }"
        muted
        playsinline
      />
      <div
        v-if="!scanning"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs text-[var(--text-muted)]"
      >
        <Camera class="h-6 w-6 opacity-60" />
        <span>Camera idle — click Start Camera or use USB scanner below</span>
      </div>
    </div>

    <form class="flex items-center gap-2" @submit.prevent="submitManual">
      <input
        v-model="manualInput"
        type="text"
        :placeholder="placeholder"
        class="w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] transition-colors outline-none focus:border-[var(--primary)]"
      />
      <button
        type="submit"
        class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
      >
        Submit
      </button>
    </form>

    <p v-if="lastCode" class="mt-2 text-xs text-[var(--text-muted)]">
      Last scanned: <span class="font-mono font-semibold text-[var(--text-primary)]">{{ lastCode }}</span>
    </p>
    <p v-if="errorMessage" class="mt-2 text-xs text-[var(--danger)]">
      {{ errorMessage }}
    </p>
  </div>
</template>
