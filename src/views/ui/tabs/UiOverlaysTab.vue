<script setup lang="ts">
import { ref } from 'vue';
import { UI_SHOWCASE_META } from '@/data';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import {
  VAlert,
  VButton,
  VCard,
  VConfirmDialog,
  VDescriptionList,
  VDropdown,
  VPopover,
  VStatusBar,
  VTooltip
} from '@/components/ui';
import { ChevronDown, Sparkles } from '@lucide/vue';

const confirmOpen = ref(false);
const dropdownItems = [
  { label: 'Duplicate Record', onClick: () => toast.info('Duplicated record') },
  { label: 'Export JSON', onClick: () => toast.success('Exported JSON') },
  { label: 'Delete Item', danger: true, divider: true, onClick: () => (confirmOpen.value = true) }
];

const runConfirmDialog = async () => {
  const ok = await dialog.confirm({
    title: 'Publish Release v2.4?',
    description: 'This will notify 24 active workspace members immediately.',
    confirmText: 'Publish Now'
  });
  if (ok) toast.success('Release published');
};

const runPromptDialog = async () => {
  const name = await dialog.prompt({
    title: 'Create New Workspace',
    description: 'Enter a unique display name for your tenant workspace.',
    placeholder: 'e.g. Acme Studio APAC',
    confirmText: 'Create'
  });
  if (name) toast.success(`Created "${name}"`);
};

const runDangerDialog = async () => {
  const ok = await dialog.confirm({
    title: 'Revoke API Key?',
    description: 'Requests using this key will immediately fail.',
    tone: 'danger',
    requireText: 'REVOKE',
    confirmText: 'Revoke Key'
  });
  if (ok) toast.error('API key revoked');
};

const saveBtnState = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
const syncStatus = ref<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');
const syncTime = ref('Just now');

const runInlineSave = (shouldFail = false) => {
  saveBtnState.value = 'loading';
  syncStatus.value = 'saving';
  syncTime.value = '';
  setTimeout(() => {
    if (shouldFail) {
      saveBtnState.value = 'error';
      syncStatus.value = 'error';
    } else {
      saveBtnState.value = 'success';
      syncStatus.value = 'saved';
      syncTime.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    setTimeout(() => {
      saveBtnState.value = 'idle';
    }, 1800);
  }, 600);
};
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <VCard
      title="Lightweight SweetAlert Dialogs & Toasts"
      subtitle="Zero-dependency await dialog.*() modals + toast() notifications"
    >
      <div class="space-y-4">
        <div class="flex flex-wrap gap-2">
          <VButton
            variant="secondary"
            size="sm"
            @click="dialog.success('Deployment Complete', 'All services are live and healthy.')"
          >
            Success Dialog
          </VButton>
          <VButton
            variant="secondary"
            size="sm"
            @click="dialog.warning('Storage Quota at 90%', 'Upgrade your plan or archive old assets.')"
          >
            Warning Dialog
          </VButton>
          <VButton
            variant="secondary"
            size="sm"
            @click="dialog.error('Request Failed', 'The upstream gateway timed out after 30s.')"
          >
            Error Dialog
          </VButton>
          <VButton
            variant="secondary"
            size="sm"
            @click="
              dialog.alert({
                title: 'Synced Successfully',
                description: 'This dialog closes automatically in 2.5s.',
                tone: 'success',
                timer: 2500
              })
            "
          >
            Auto-Close (2.5s)
          </VButton>
        </div>
        <div class="flex flex-wrap gap-2">
          <VButton size="sm" @click="runConfirmDialog"> <Sparkles :size="13" /> Confirm Dialog </VButton>
          <VButton variant="secondary" size="sm" @click="runPromptDialog">Prompt Dialog</VButton>
          <VButton variant="danger" size="sm" @click="runDangerDialog">Typed Guard</VButton>
          <VButton variant="ghost" size="sm" @click="toast.success('Changes saved')">Quick Toast</VButton>
        </div>
        <div class="space-y-2.5 pt-1">
          <VAlert variant="info" title="Info Alert" description="Clean restrained inline banner." />
          <VAlert variant="success" title="Saved" description="Configuration synced cleanly." />
        </div>
      </div>
    </VCard>

    <VCard title="Dropdown, Popover, Tooltip & Modals" subtitle="Floating overlays and keyboard hints">
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2.5">
          <VDropdown :items="dropdownItems">
            <template #trigger>
              <VButton variant="secondary" size="sm">Actions <ChevronDown :size="13" /></VButton>
            </template>
          </VDropdown>
          <VPopover title="Quick Filter" align="left" width="14rem">
            <template #trigger>
              <VButton variant="secondary" size="sm">Open Popover</VButton>
            </template>
            <template #default="{ close }">
              <div class="space-y-2 text-xs">
                <p class="text-secondary">Press <kbd class="vexa-kbd">?</kbd> anywhere for shortcuts.</p>
                <VButton size="xs" @click="close">Close</VButton>
              </div>
            </template>
          </VPopover>
          <VTooltip text="Appears on top" side="top">
            <VButton variant="secondary" size="sm">Hover Tooltip</VButton>
          </VTooltip>
          <VButton variant="danger" size="sm" @click="confirmOpen = true">Confirm Modal</VButton>
        </div>
        <VDescriptionList :items="UI_SHOWCASE_META" :columns="2" />
      </div>
    </VCard>

    <VCard
      title="Inline & Non-Toast Feedback"
      subtitle="Button inline states, live save status bar, and dismissible alerts"
      class="lg:col-span-2"
    >
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <VButton
            size="sm"
            :state="saveBtnState"
            :state-label="
              saveBtnState === 'loading'
                ? 'Saving...'
                : saveBtnState === 'success'
                  ? 'Saved'
                  : saveBtnState === 'error'
                    ? 'Save Failed'
                    : ''
            "
            @click="runInlineSave(false)"
          >
            Save Changes
          </VButton>
          <VButton variant="secondary" size="sm" @click="runInlineSave(true)">Simulate Error</VButton>
          <VButton
            variant="ghost"
            size="sm"
            @click="
              syncStatus = syncStatus === 'offline' ? 'saved' : 'offline';
              syncTime = syncStatus === 'saved' ? 'Just now' : '';
            "
          >
            Toggle Offline
          </VButton>
        </div>
        <VStatusBar :status="syncStatus" :timestamp="syncTime">
          <template v-if="syncStatus === 'error'" #actions>
            <VButton variant="danger" size="xs" @click="runInlineSave(false)">Retry</VButton>
          </template>
        </VStatusBar>
        <VAlert
          variant="warning"
          title="Dismissible Inline Banner"
          description="Stays visible until the user explicitly closes it — ideal for form validation or billing warnings."
          dismissible
        />
      </div>
    </VCard>

    <VConfirmDialog
      v-model:open="confirmOpen"
      title="Delete Demo Item?"
      description="Reusable confirmation modal for destructive actions."
      confirm-text="Delete"
      variant="danger"
      @confirm="
        confirmOpen = false;
        toast.success('Item deleted');
      "
    />
  </div>
</template>
