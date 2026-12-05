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
  <div class="border-border bg-card rounded-panel border p-4">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2">
        <ScanLine class="text-primary h-4 w-4 shrink-0" />
        <span class="text-foreground text-sm font-semibold">{{ label }}</span>
      </div>
      <button
        type="button"
        class="border-border bg-subtle text-foreground hover:border-primary rounded-control inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
        @click="scanning ? stopScanner() : startScanner()"
      >
        <CameraOff v-if="scanning" class="text-danger h-3.5 w-3.5" />
        <Camera v-else class="text-primary h-3.5 w-3.5" />
        <span>{{ scanning ? 'Stop Camera' : 'Start Camera' }}</span>
      </button>
    </div>

    <div class="border-border bg-input rounded-control relative mb-3 overflow-hidden border">
      <video
        ref="videoRef"
        class="h-48 w-full object-cover"
        :class="{ 'opacity-30': !scanning }"
        muted
        playsinline
      />
      <div
        v-if="!scanning"
        class="text-muted pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs"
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
        class="border-border bg-input text-foreground focus:border-primary rounded-control w-full border px-3 py-2 text-xs transition-colors outline-none"
      />
      <button
        type="submit"
        class="bg-primary text-primary-foreground rounded-control shrink-0 px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
      >
        Submit
      </button>
    </form>

    <p v-if="lastCode" class="text-muted mt-2 text-xs">
      Last scanned: <span class="text-foreground font-mono font-semibold">{{ lastCode }}</span>
    </p>
    <p v-if="errorMessage" class="text-danger mt-2 text-xs">
      {{ errorMessage }}
    </p>
  </div>
</template>
