<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_STORAGE_FILES, type StorageFile } from '@vexa/mock-data';
import {
  VBadge,
  VButton,
  VCard,
  VDescriptionList,
  VDrawer,
  VFileUpload,
  VModal,
  VPageHeader,
  VProgress,
  VSearchInput,
  VSegmented
} from '@/components/ui';
import { dialog } from '@/composables/useDialog';
import { toast } from '@/composables/useToast';
import { vexaClient } from '@/lib/sdk';
import {
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Upload
} from '@lucide/vue';

const folders = ['All', 'Invoices', 'Brand Assets', 'Exports', 'Contracts'] as const;
const activeFolder = ref<(typeof folders)[number]>('All');
const viewMode = ref('Grid');
const query = ref('');
const uploadModalOpen = ref(false);
const selectedFile = ref<StorageFile | null>(null);
const previewOpen = ref(false);

const files = ref<StorageFile[]>(INITIAL_STORAGE_FILES.map((f) => ({ ...f })));

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return files.value.filter((f) => {
    const matchFolder = activeFolder.value === 'All' || f.folder === activeFolder.value;
    const matchQ = !q || f.name.toLowerCase().includes(q) || f.owner.toLowerCase().includes(q);
    return matchFolder && matchQ;
  });
});

const openPreview = (f: StorageFile) => {
  selectedFile.value = f;
  previewOpen.value = true;
};

const renameFile = async (f: StorageFile) => {
  const next = await dialog.prompt({
    title: 'Rename File',
    inputLabel: 'New Filename',
    defaultValue: f.name,
    confirmText: 'Rename'
  });
  if (!next) return;
  f.name = next.trim();
  toast.success('File renamed', { description: f.name });
};

const deleteFile = async (f: StorageFile) => {
  const ok = await dialog.confirm({
    title: `Delete "${f.name}"?`,
    description: 'This removes the object from S3 Jakarta storage permanently.',
    tone: 'danger',
    confirmText: 'Delete File'
  });
  if (!ok) return;
  files.value = files.value.filter((item) => item.id !== f.id);
  previewOpen.value = false;
  toast.info('Object removed from bucket');
};

const handleUpload = async (file: File, onProgress: (pct: number) => void) => {
  await vexaClient.storage.presignAndUpload(file, onProgress);
  files.value.unshift({
    id: `f-${Date.now()}`,
    name: file.name,
    folder: activeFolder.value === 'All' ? 'Exports' : activeFolder.value,
    kind: file.name.endsWith('.csv') ? 'csv' : file.type.startsWith('image/') ? 'image' : 'pdf',
    size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    updatedAt: 'Just now',
    owner: 'Harry Pratama',
    bucketPath: `s3://vexa-jakarta/uploads/${file.name}`
  });
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="File Manager & Media Library"
      subtitle="Browse S3 bucket folders, inspect metadata, upload assets, and manage tenant documents"
    >
      <template #actions>
        <VSegmented v-model="viewMode" :options="['Grid', 'List']" />
        <VButton variant="primary" size="sm" @click="uploadModalOpen = true">
          <Upload :size="14" /> Upload Files
        </VButton>
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <!-- Folder Rail -->
      <div class="space-y-4 lg:col-span-3">
        <VCard title="Storage Buckets" padding="sm">
          <div class="space-y-1">
            <button
              v-for="folder in folders"
              :key="folder"
              type="button"
              class="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition"
              :style="
                activeFolder === folder
                  ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
                  : { color: 'var(--text-secondary)' }
              "
              @click="activeFolder = folder"
            >
              <span class="flex items-center gap-2"> <Folder :size="14" /> {{ folder }} </span>
              <span class="font-mono-num text-[11px] opacity-75">
                {{ folder === 'All' ? files.length : files.filter((f) => f.folder === folder).length }}
              </span>
            </button>
          </div>
        </VCard>

        <VCard title="Quota Usage" padding="md">
          <div class="space-y-2.5">
            <VProgress :value="30" label="148.4 / 500 GB" show-value size="sm" />
            <p class="text-[11px]" style="color: var(--text-muted)">
              AES-256 server-side encryption enabled on all objects.
            </p>
          </div>
        </VCard>
      </div>

      <!-- Main Files Grid / List -->
      <div class="space-y-4 lg:col-span-9">
        <div class="flex items-center justify-between gap-3">
          <div class="w-full max-w-sm">
            <VSearchInput v-model="query" placeholder="Search files or owners..." />
          </div>
          <span class="font-mono-num text-xs" style="color: var(--text-muted)">
            {{ filtered.length }} objects
          </span>
        </div>

        <div v-if="viewMode === 'Grid'" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="file in filtered"
            :key="file.id"
            class="vexa-card-interactive cursor-pointer p-4"
            @click="openPreview(file)"
          >
            <div class="flex items-start justify-between gap-2">
              <div
                class="flex h-10 w-10 items-center justify-center rounded-lg"
                :style="{
                  backgroundColor:
                    file.kind === 'image'
                      ? 'var(--primary-soft)'
                      : file.kind === 'csv'
                        ? 'var(--success-soft)'
                        : 'var(--warning-soft)',
                  color:
                    file.kind === 'image'
                      ? 'var(--primary)'
                      : file.kind === 'csv'
                        ? 'var(--success)'
                        : 'var(--warning)'
                }"
              >
                <ImageIcon v-if="file.kind === 'image'" :size="18" />
                <FileSpreadsheet v-else-if="file.kind === 'csv'" :size="18" />
                <FileCode2 v-else-if="file.kind === 'json'" :size="18" />
                <FileText v-else :size="18" />
              </div>
              <VBadge variant="neutral">{{ file.folder }}</VBadge>
            </div>
            <p class="mt-3 truncate text-xs font-semibold" style="color: var(--text-primary)">
              {{ file.name }}
            </p>
            <div
              class="mt-1.5 flex items-center justify-between text-[11px]"
              style="color: var(--text-muted)"
            >
              <span class="font-mono-num">{{ file.size }}</span>
              <span>{{ file.updatedAt }}</span>
            </div>
          </div>
        </div>

        <VCard v-else padding="none">
          <div class="divide-y" style="border-color: var(--border-color)">
            <div
              v-for="file in filtered"
              :key="file.id"
              class="vexa-table-row flex cursor-pointer items-center justify-between gap-4 px-4 py-3 text-xs"
              @click="openPreview(file)"
            >
              <div class="flex min-w-0 items-center gap-3">
                <FileText :size="15" style="color: var(--primary)" />
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ file.name }}</p>
                  <p class="text-[11px]" style="color: var(--text-muted)">
                    {{ file.folder }} · {{ file.owner }}
                  </p>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-4">
                <span class="font-mono-num text-[11px]" style="color: var(--text-secondary)">
                  {{ file.size }}
                </span>
                <span class="hidden text-[11px] sm:inline" style="color: var(--text-muted)">
                  {{ file.updatedAt }}
                </span>
              </div>
            </div>
          </div>
        </VCard>
      </div>
    </div>

    <!-- File Detail Drawer -->
    <VDrawer
      v-model:open="previewOpen"
      :title="selectedFile?.name ?? 'File Details'"
      description="Inspect object metadata, copy S3 URI, or rename/remove"
    >
      <div v-if="selectedFile" class="space-y-4">
        <div
          class="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed"
          style="border-color: var(--border-strong); background-color: var(--bg-subtle)"
        >
          <FileText :size="30" style="color: var(--primary)" />
          <span class="mt-2 font-mono text-xs font-semibold"
            >{{ selectedFile.kind.toUpperCase() }} PREVIEW</span
          >
        </div>
        <VDescriptionList
          :columns="1"
          :items="[
            { label: 'Folder', value: selectedFile.folder },
            { label: 'Size', value: selectedFile.size, mono: true },
            { label: 'Uploaded By', value: selectedFile.owner },
            { label: 'Last Modified', value: selectedFile.updatedAt },
            { label: 'S3 URI', value: selectedFile.bucketPath, mono: true, copyable: true }
          ]"
        />
      </div>
      <template v-if="selectedFile" #footer>
        <VButton variant="secondary" size="sm" @click="renameFile(selectedFile)">
          <Pencil :size="13" /> Rename
        </VButton>
        <VButton variant="danger" size="sm" @click="deleteFile(selectedFile)">
          <Trash2 :size="13" /> Delete
        </VButton>
      </template>
    </VDrawer>

    <!-- Upload Modal -->
    <VModal v-model:open="uploadModalOpen" title="Upload to S3 Bucket" size="lg">
      <VFileUpload :on-upload="handleUpload" />
      <template #footer>
        <VButton variant="primary" @click="uploadModalOpen = false">Done</VButton>
      </template>
    </VModal>
  </div>
</template>
