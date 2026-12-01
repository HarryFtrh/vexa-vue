<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X, RotateCcw, Loader2 } from '@lucide/vue';
import { toast } from '@/composables/useToast';
import { compressImageFile } from '@/utils/image';
import { validateUploadFile } from '@/utils/uploadValidation';

interface UploadEntry {
  id: string;
  file: File;
  name: string;
  size: number;
  preview?: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

const props = withDefaults(
  defineProps<{
    accept?: string;
    multiple?: boolean;
    maxSizeMb?: number;
    maxFiles?: number;
    allowDuplicates?: boolean;
    autoCompressImages?: boolean;
    onUpload?: (file: File, onProgress: (pct: number) => void) => Promise<void>;
  }>(),
  {
    accept: '*/*',
    multiple: true,
    maxSizeMb: 10,
    maxFiles: undefined,
    allowDuplicates: false,
    autoCompressImages: false,
    onUpload: undefined
  }
);

const emit = defineEmits<{
  (e: 'uploaded', file: File): void;
  (e: 'rejected', payload: { file: File; reason: string }): void;
}>();

const inputEl = ref<HTMLInputElement | null>(null);
const dragging = ref(false);
const entries = ref<UploadEntry[]>([]);
const timers = new Map<string, ReturnType<typeof setInterval>>();

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const startUpload = async (entry: UploadEntry) => {
  entry.status = 'uploading';
  entry.progress = 0;
  entry.error = undefined;

  if (props.onUpload) {
    try {
      await props.onUpload(entry.file, (pct) => {
        entry.progress = Math.min(100, Math.max(0, Math.round(pct)));
      });
      entry.progress = 100;
      entry.status = 'done';
      emit('uploaded', entry.file);
      toast.success('Upload complete', { description: entry.name });
    } catch (err) {
      entry.status = 'error';
      entry.error = err instanceof Error ? err.message : 'Upload failed';
      toast.error('Upload failed', { description: entry.name });
    }
    return;
  }

  // Smooth simulated upload progress in mock/demo mode
  const timer = setInterval(() => {
    const step = Math.floor(Math.random() * 18) + 8;
    entry.progress = Math.min(100, entry.progress + step);
    if (entry.progress >= 100) {
      clearInterval(timer);
      timers.delete(entry.id);
      entry.status = 'done';
      emit('uploaded', entry.file);
      toast.success('File uploaded', { description: `${entry.name} (${formatBytes(entry.size)})` });
    }
  }, 180);
  timers.set(entry.id, timer);
};

const addFiles = async (fileList: FileList | null) => {
  if (!fileList) return;
  for (const rawFile of Array.from(fileList)) {
    const id = `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const activeCount = entries.value.filter((e) => e.status !== 'error').length;
    if (props.maxFiles !== undefined && activeCount >= props.maxFiles) {
      const reason = `Maximum ${props.maxFiles} file${props.maxFiles > 1 ? 's' : ''} allowed`;
      emit('rejected', { file: rawFile, reason });
      toast.error('File limit reached', { description: `${rawFile.name}: ${reason}.` });
      continue;
    }

    const validation = validateUploadFile(rawFile, {
      accept: props.accept,
      maxSizeMb: props.maxSizeMb,
      allowDuplicates: props.allowDuplicates,
      existingFiles: entries.value.map((e) => e.file)
    });

    if (!validation.valid) {
      const reason = validation.reason ?? 'Invalid file';
      entries.value.unshift({
        id,
        file: rawFile,
        name: rawFile.name,
        size: rawFile.size,
        preview: rawFile.type.startsWith('image/') ? URL.createObjectURL(rawFile) : undefined,
        progress: 0,
        status: 'error',
        error: reason
      });
      emit('rejected', { file: rawFile, reason });
      toast.error('File rejected', { description: `${rawFile.name} — ${reason}.` });
      continue;
    }

    const processedFile =
      props.autoCompressImages && rawFile.type.startsWith('image/')
        ? await compressImageFile(rawFile).catch(() => rawFile)
        : rawFile;

    const preview = processedFile.type.startsWith('image/') ? URL.createObjectURL(processedFile) : undefined;

    const entry: UploadEntry = {
      id,
      file: processedFile,
      name: processedFile.name,
      size: processedFile.size,
      preview,
      progress: 0,
      status: 'uploading'
    };
    entries.value.unshift(entry);
    const reactiveEntry = entries.value.find((e) => e.id === id);
    if (reactiveEntry) startUpload(reactiveEntry);
  }
};

const onDrop = (e: DragEvent) => {
  dragging.value = false;
  addFiles(e.dataTransfer?.files ?? null);
};

const onInputChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  addFiles(input.files);
  input.value = '';
};

const removeEntry = (id: string) => {
  const timer = timers.get(id);
  if (timer) {
    clearInterval(timer);
    timers.delete(id);
  }
  const found = entries.value.find((e) => e.id === id);
  if (found?.preview) URL.revokeObjectURL(found.preview);
  entries.value = entries.value.filter((e) => e.id !== id);
};

onUnmounted(() => {
  timers.forEach((t) => clearInterval(t));
  timers.clear();
  entries.value.forEach((e) => e.preview && URL.revokeObjectURL(e.preview));
});
</script>

<template>
  <div class="space-y-3">
    <!-- Dropzone -->
    <div
      role="button"
      tabindex="0"
      class="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-7 text-center transition"
      :style="
        dragging
          ? { borderColor: 'var(--primary)', backgroundColor: 'var(--primary-soft)' }
          : { borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-subtle)' }
      "
      @click="inputEl?.click()"
      @keydown.enter.prevent="inputEl?.click()"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="inputEl"
        type="file"
        class="hidden"
        :accept="accept"
        :multiple="multiple"
        @change="onInputChange"
      />
      <div
        class="mb-2 flex h-10 w-10 items-center justify-center rounded-lg"
        style="background: var(--bg-card); color: var(--primary); border: 1px solid var(--border-color)"
      >
        <UploadCloud :size="18" />
      </div>
      <p class="text-xs font-semibold">Click to upload or drag and drop</p>
      <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">
        Any file up to {{ maxSizeMb }} MB · Supports direct S3 / R2 Presigned URL uploads
      </p>
    </div>

    <!-- Upload Queue -->
    <div v-if="entries.length > 0" class="space-y-2">
      <div
        v-for="item in entries"
        :key="item.id"
        class="space-y-2 rounded-lg border p-3 text-xs"
        style="border-color: var(--border-color); background-color: var(--bg-card)"
      >
        <div class="flex items-center gap-3">
          <img
            v-if="item.preview"
            :src="item.preview"
            :alt="item.name"
            class="h-9 w-9 shrink-0 rounded-md border object-cover"
            style="border-color: var(--border-color)"
          />
          <div
            v-else
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
            style="background: var(--bg-subtle); color: var(--text-secondary)"
          >
            <FileText :size="16" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <p class="truncate font-semibold">{{ item.name }}</p>
              <span class="shrink-0 font-mono text-[11px]" style="color: var(--text-muted)">
                <template v-if="item.status === 'uploading'">{{ item.progress }}%</template>
                <template v-else-if="item.status === 'done'">Done</template>
                <template v-else>Failed</template>
              </span>
            </div>
            <p
              class="text-[11px]"
              :style="{ color: item.status === 'error' ? 'var(--danger)' : 'var(--text-muted)' }"
            >
              {{ item.error ?? formatBytes(item.size) }}
            </p>
          </div>

          <div class="flex shrink-0 items-center gap-1">
            <Loader2
              v-if="item.status === 'uploading'"
              :size="14"
              class="animate-spin"
              style="color: var(--primary)"
            />
            <CheckCircle2 v-else-if="item.status === 'done'" :size="15" style="color: var(--success)" />
            <AlertCircle v-else :size="15" style="color: var(--danger)" />

            <button
              v-if="item.status === 'error'"
              type="button"
              class="rounded p-1 hover:opacity-80"
              style="color: var(--primary)"
              title="Retry"
              @click="startUpload(item)"
            >
              <RotateCcw :size="13" />
            </button>
            <button
              type="button"
              class="rounded p-1 hover:opacity-80"
              style="color: var(--text-muted)"
              title="Cancel / Remove"
              @click="removeEntry(item.id)"
            >
              <X :size="13" />
            </button>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--bg-subtle)">
          <div
            class="h-full rounded-full transition-all duration-150"
            :style="{
              width: `${item.progress}%`,
              backgroundColor:
                item.status === 'done'
                  ? 'var(--success)'
                  : item.status === 'error'
                    ? 'var(--danger)'
                    : 'var(--primary)'
            }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
