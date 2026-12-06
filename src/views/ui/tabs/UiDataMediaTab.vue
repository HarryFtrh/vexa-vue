<script setup lang="ts">
import { ref } from 'vue';
import {
  UI_SHOWCASE_ACCORDION,
  UI_SHOWCASE_GALLERY,
  UI_SHOWCASE_TABLE_ROWS,
  UI_SHOWCASE_TIMELINE
} from '@/data';
import {
  VAccordion,
  VCard,
  VCodeBlock,
  VDataTable,
  VEmptyState,
  VImageGallery,
  VPagination,
  VStepper,
  VSwitch,
  VTimeline
} from '@/components/ui';

const demoStep = ref(1);
const demoPage = ref(2);
const demoTableLoading = ref(false);
const tableCols = [
  { key: 'name', label: 'Service', sortable: true },
  { key: 'region', label: 'Region', sortable: true },
  { key: 'latency', label: 'p99 (ms)', sortable: true, align: 'right' as const },
  { key: 'status', label: 'Status' }
];
</script>

<template>
  <div class="space-y-4">
    <VCard title="VImageGallery & Lightbox" subtitle="Lazy grid, fullscreen zoom, keyboard nav & thumbnails">
      <VImageGallery :items="UI_SHOWCASE_GALLERY" :columns="3" aspect="photo" />
    </VCard>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <VCard title="VTimeline" subtitle="Activity log stream">
        <VTimeline :items="UI_SHOWCASE_TIMELINE" />
      </VCard>
      <VCard title="VAccordion & VCodeBlock" subtitle="Smooth grid collapse and copyable snippet">
        <div class="space-y-3">
          <VAccordion :items="UI_SHOWCASE_ACCORDION" />
          <VCodeBlock language="ts" code="import { VButton, VDataTable } from '@/components/ui';" />
        </div>
      </VCard>
    </div>

    <VCard title="VStepper, VDataTable & VPagination" subtitle="Composite navigation and data table">
      <template #actions>
        <VSwitch v-model="demoTableLoading" label="Skeleton" />
      </template>
      <div class="space-y-4">
        <VStepper
          :current="demoStep"
          clickable
          :steps="[{ title: 'Account' }, { title: 'Workspace' }, { title: 'Billing' }]"
          @select="demoStep = $event"
        />
        <VDataTable :columns="tableCols" :rows="UI_SHOWCASE_TABLE_ROWS" :loading="demoTableLoading" compact />
        <VPagination v-model:page="demoPage" :total-pages="5" :showing="3" :total-items="48" />
        <VEmptyState title="No archived records" description="Archived items will appear here." />
      </div>
    </VCard>
  </div>
</template>
