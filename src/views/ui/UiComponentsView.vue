<script setup lang="ts">
import { ref } from 'vue';
import {
  UI_SHOWCASE_ACCORDION,
  UI_SHOWCASE_GALLERY,
  UI_SHOWCASE_META,
  UI_SHOWCASE_TABLE_ROWS,
  UI_SHOWCASE_TIMELINE
} from '@/data';
import ErpToolkitShowcase from './ErpToolkitShowcase.vue';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import {
  VAccordion,
  VAlert,
  VAvatar,
  VBadge,
  VButton,
  VCard,
  VCheckbox,
  VCodeBlock,
  VConfirmDialog,
  VCopyButton,
  VDataTable,
  VDatePicker,
  VDescriptionList,
  VDrawer,
  VDropdown,
  VEmptyState,
  VFileUpload,
  VImageGallery,
  VInput,
  VModal,
  VMultiSelect,
  VNumberInput,
  VPageHeader,
  VPagination,
  VPopover,
  VProgress,
  VRadioGroup,
  VRichEditor,
  VSegmented,
  VSelect,
  VSkeleton,
  VSlider,
  VStatusBar,
  VStepper,
  VSwitch,
  VTabs,
  VTextarea,
  VTimeline,
  VTooltip
} from '@/components/ui';
import { ChevronDown, Sparkles } from '@lucide/vue';

const activeTab = ref('primitives');
const tabItems = [
  { value: 'primitives', label: 'Primitives', badge: 14 },
  { value: 'inputs', label: 'Inputs & Forms', badge: 12 },
  { value: 'overlays', label: 'Overlays & Feedback', badge: 11 },
  { value: 'data', label: 'Data & Media', badge: 11 }
];

const modalOpen = ref(false);
const drawerOpen = ref(false);
const confirmOpen = ref(false);
const demoDate = ref('2026-11-29');
const demoText = ref('Harry');
const demoBio = ref('Clean modular architecture across Vue 3 and Svelte 5.');
const demoRegion = ref('ap-southeast-3');
const demoSegment = ref('Monthly');
const demoChecked = ref(true);
const demoSwitch = ref(true);
const demoMulti = ref<string[]>(['users:read', 'invoices:read']);
const demoRadio = ref('pro');
const demoSlider = ref(35);
const demoNumber = ref(120);
const demoMarkdown = ref('## Release Notes\n- Split **48 UI components** into 5 layers\n- Pinned all deps');
const demoFiles = ref<File[]>([]);
const demoStep = ref(1);
const demoPage = ref(1);
const demoTableLoading = ref(false);

const tableCols = [
  { key: 'name', label: 'Service', sortable: true },
  { key: 'region', label: 'Region', sortable: true },
  { key: 'latency', label: 'p99 (ms)', sortable: true, align: 'right' as const },
  { key: 'status', label: 'Status' }
];

const dropdownItems = [
  { label: 'View details', description: 'Open slide-over drawer', onClick: () => (drawerOpen.value = true) },
  { label: 'Duplicate item', onClick: () => toast.info('Item duplicated') },
  { label: 'Delete permanently', danger: true, divider: true, onClick: () => (confirmOpen.value = true) }
];

const runConfirmDialog = async () => {
  const ok = await dialog.confirm({
    title: 'Deploy to Production?',
    description: 'Builds and publishes the static bundle to edge nodes.',
    confirmText: 'Deploy'
  });
  if (ok) toast.success('Deployment triggered');
};

const runPromptDialog = async () => {
  const name = await dialog.prompt({
    title: 'Create Environment',
    inputLabel: 'Environment slug',
    placeholder: 'e.g. staging-jkt',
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
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="UI Kit & Components"
      subtitle="65 components organized into primitives, navigation, overlays, widgets, and shells."
    >
      <template #actions>
        <VBadge variant="primary">65 Components</VBadge>
        <VButton variant="secondary" size="sm" @click="drawerOpen = true">Drawer</VButton>
        <VButton size="sm" @click="modalOpen = true">Modal</VButton>
      </template>
    </VPageHeader>

    <VTabs v-model="activeTab" :items="tabItems" variant="underline" />

    <!-- TAB 1: PRIMITIVES -->
    <div v-if="activeTab === 'primitives'" class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <VCard title="Buttons, Badges & Avatars" subtitle="components/ui/primitives">
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <VButton variant="primary">Primary</VButton>
            <VButton variant="secondary">Secondary</VButton>
            <VButton variant="ghost">Ghost</VButton>
            <VButton variant="danger">Danger</VButton>
            <VButton size="xs">XS</VButton>
            <VButton loading>Saving</VButton>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <VBadge variant="primary" dot>Primary</VBadge>
            <VBadge variant="success" dot>Active</VBadge>
            <VBadge variant="warning" dot>Pending</VBadge>
            <VBadge variant="danger" dot>Failed</VBadge>
            <VBadge variant="neutral">Neutral</VBadge>
            <VCopyButton value="npm run build" label="Copy cmd" />
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <VAvatar initials="HA" color="var(--primary)" size="sm" />
            <VAvatar initials="VR" color="var(--success)" size="md" />
            <VAvatar initials="SV" color="var(--warning)" size="lg" />
            <VSegmented v-model="demoSegment" :options="['Monthly', 'Annual']" />
          </div>
        </div>
      </VCard>

      <VCard title="VProgress & VSkeleton" subtitle="Linear, indeterminate, multi-segment, and circular ring">
        <div class="space-y-3.5">
          <VProgress :value="78" label="Storage Quota" show-value />
          <VProgress :value="92" label="API Throughput" tone="warning" show-value size="md" />
          <VProgress label="Syncing workspace..." indeterminate tone="info" />
          <VProgress
            label="Disk Breakdown"
            size="md"
            :segments="[
              { value: 42, tone: 'primary', label: 'Media' },
              { value: 26, tone: 'success', label: 'Docs' },
              { value: 14, tone: 'warning', label: 'Backups' }
            ]"
          />
          <div class="flex flex-wrap items-center gap-5 pt-1">
            <VProgress variant="circular" :value="84" label="CPU" show-value />
            <VProgress variant="circular" :value="62" tone="success" label="Memory" show-value />
            <VProgress variant="circular" indeterminate tone="info" label="Sync" :ring-size="56" />
          </div>
          <div class="space-y-1.5 pt-1">
            <VSkeleton height="12px" width="60%" />
            <VSkeleton height="12px" width="85%" />
          </div>
        </div>
      </VCard>
    </div>

    <!-- TAB 2: INPUTS & FORMS -->
    <div v-else-if="activeTab === 'inputs'" class="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <VCard
        title="Text, Select & Toggles"
        subtitle="Controlled inputs with consistent border and focus ring"
      >
        <div class="space-y-4">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <VInput v-model="demoText" label="Workspace Owner" />
            <VSelect
              v-model="demoRegion"
              label="Region"
              searchable
              :options="[
                { value: 'ap-southeast-3', label: 'Jakarta (ap-southeast-3)' },
                { value: 'ap-southeast-1', label: 'Singapore (ap-southeast-1)' },
                { value: 'us-east-1', label: 'Virginia (us-east-1)' }
              ]"
            />
          </div>
          <VMultiSelect
            v-model="demoMulti"
            label="Permission Scopes"
            :options="['users:read', 'users:write', 'invoices:read', 'webhooks:manage']"
          />
          <VRadioGroup
            v-model="demoRadio"
            label="Plan Tier"
            :options="[
              { value: 'starter', label: 'Starter', description: 'Up to 5 seats' },
              { value: 'pro', label: 'Enterprise', description: 'Unlimited tenants', badge: 'Popular' }
            ]"
          />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <VSlider v-model="demoSlider" label="Seats" :min="5" :max="100" :step="5" suffix=" seats" />
            <VNumberInput
              v-model="demoNumber"
              label="Unit Price"
              prefix="$"
              :min="10"
              :max="1000"
              :step="10"
            />
          </div>
          <div class="flex flex-wrap items-center gap-5 pt-1">
            <VCheckbox v-model="demoChecked" label="Require 2FA" />
            <VSwitch v-model="demoSwitch" label="Auto-renew" />
          </div>
          <VTextarea v-model="demoBio" label="Notes" :rows="2" />
        </div>
      </VCard>

      <div class="space-y-4">
        <VCard title="DatePicker & FileUpload" subtitle="Calendar popover & drag-and-drop uploader">
          <div class="space-y-4">
            <VDatePicker v-model="demoDate" label="Billing Cycle Date" />
            <VFileUpload v-model="demoFiles" accept=".png,.jpg,.pdf,.csv" multiple />
          </div>
        </VCard>
        <VCard title="VRichEditor" subtitle="Safe Markdown editor with live token preview">
          <VRichEditor v-model="demoMarkdown" label="Release Notes" :rows="5" />
        </VCard>
      </div>
    </div>

    <!-- TAB 3: OVERLAYS & FEEDBACK -->
    <div v-else-if="activeTab === 'overlays'" class="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
    </div>

    <!-- TAB 4: DATA & MEDIA -->
    <div v-else class="space-y-4">
      <VCard
        title="VImageGallery & Lightbox"
        subtitle="Lazy grid, fullscreen zoom, keyboard nav & thumbnails"
      >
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
          <VDataTable
            :columns="tableCols"
            :rows="UI_SHOWCASE_TABLE_ROWS"
            :loading="demoTableLoading"
            compact
          />
          <VPagination v-model:page="demoPage" :total-pages="5" :showing="3" :total-items="48" />
          <VEmptyState title="No archived records" description="Archived items will appear here." />
        </div>
      </VCard>
    </div>

    <!-- Shared Overlays -->
    <VModal v-model:open="modalOpen" title="Reusable Modal" description="Escape & backdrop dismissal.">
      <p class="text-secondary text-xs leading-relaxed">
        Centered dialog supporting `sm`, `md`, and `lg` sizes with full Vue 3 & Svelte 5 parity.
      </p>
      <template #footer>
        <VButton variant="secondary" size="sm" @click="modalOpen = false">Cancel</VButton>
        <VButton size="sm" @click="modalOpen = false">Confirm</VButton>
      </template>
    </VModal>

    <VDrawer v-model:open="drawerOpen" title="Slide-over Drawer" description="Detail panel or quick form.">
      <div class="space-y-3">
        <VInput v-model="demoText" label="Workspace Owner" />
        <VTextarea v-model="demoBio" label="Notes" :rows="3" />
      </div>
      <template #footer>
        <VButton variant="secondary" size="sm" @click="drawerOpen = false">Close</VButton>
        <VButton
          size="sm"
          @click="
            drawerOpen = false;
            toast.success('Drawer saved');
          "
        >
          Save
        </VButton>
      </template>
    </VDrawer>

    <ErpToolkitShowcase />

    <VConfirmDialog
      v-model:open="confirmOpen"
      title="Delete Demo Item?"
      description="Reusable confirmation modal for destructive actions."
      confirm-label="Delete"
      variant="danger"
      @confirm="
        confirmOpen = false;
        toast.success('Item deleted');
      "
    />
  </div>
</template>
