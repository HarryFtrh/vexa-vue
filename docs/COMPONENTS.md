# Vexa Vue — Component Cheat Sheet

Quick copy-paste recipes for the most commonly used components among the **65 UI components** in `src/components/ui/`.

All components are exported from `@/components/ui` (or import directly from `primitives/`, `navigation/`, `overlays/`, `widgets/`, `shells/` for minimal layout chunks).

---

## 1. SweetAlert-Style Dialogs (`dialog.*`)

Zero-dependency, focus-trapped, centered modal alerts, confirmations, prompts, and typed guards. Mount `<VDialogHost />` once in `App.vue` (already configured).

```ts
import { dialog } from '@/composables/useDialog';

// Success / Warning / Error / Auto-close timer
await dialog.success('Deployment Complete', 'All services are live and healthy.');
await dialog.warning('Storage at 90%', 'Archive old assets or upgrade your plan.');
await dialog.error('Request Failed', 'Upstream gateway timed out.');
await dialog.alert({
  title: 'Synced',
  description: 'Closes automatically in 2.5s.',
  tone: 'success',
  timer: 2500
});

// Destructive confirmation
const ok = await dialog.confirm({
  title: 'Delete Record?',
  description: 'This action cannot be undone.',
  tone: 'danger',
  confirmText: 'Delete'
});
if (ok) {
  // proceed
}

// Typed confirmation guard (high-risk actions)
const confirmed = await dialog.confirm({
  title: 'Revoke Production API Key?',
  tone: 'danger',
  requireText: 'REVOKE',
  confirmText: 'Revoke Key'
});

// Input prompt
const name = await dialog.prompt({
  title: 'Rename Workspace',
  defaultValue: 'Acme HQ',
  confirmText: 'Save'
});
```

---

## 2. Inline Feedback (`VButton` State, `VStatusBar`, `VAlert`, `toast`)

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { VAlert, VButton, VStatusBar } from '@/components/ui';
import { toast } from '@/composables/useToast';

const btnState = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
const syncStatus = ref<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');

const save = async () => {
  btnState.value = 'loading';
  syncStatus.value = 'saving';
  await new Promise((r) => setTimeout(r, 500));
  btnState.value = 'success';
  syncStatus.value = 'saved';
  setTimeout(() => (btnState.value = 'idle'), 1800);
};
</script>

<template>
  <!-- 1. Inline button feedback (zero toast needed) -->
  <VButton
    :state="btnState"
    :state-label="btnState === 'loading' ? 'Saving...' : btnState === 'success' ? 'Saved' : ''"
    @click="save"
  >
    Save Changes
  </VButton>

  <!-- 2. Inline status strip (Notion / Linear style) -->
  <VStatusBar :status="syncStatus" timestamp="Just now">
    <template v-if="syncStatus === 'error'" #actions>
      <VButton variant="danger" size="xs" @click="save">Retry</VButton>
    </template>
  </VStatusBar>

  <!-- 3. Persistent dismissible banner -->
  <VAlert variant="warning" title="Trial ending soon" description="Add a card before Friday." dismissible />

  <!-- 4. Toast (optional quick notification) -->
  <VButton variant="ghost" @click="toast.success('Copied to clipboard')">Quick Toast</VButton>
</template>
```

---

## 3. Forms & Validation (`VInput`, `VSelect`, `VDatePicker` + Zod v4)

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { VButton, VInput, VSelect } from '@/components/ui';
import { z } from 'zod';

const form = ref({ email: '', role: 'Editor' });
const errors = ref<Record<string, string[]>>({});
const schema = z.object({
  email: z.string().email('Enter a valid work email'),
  role: z.string().min(1)
});

const submit = () => {
  const res = schema.safeParse(form.value);
  if (!res.success) {
    errors.value = res.error.flatten().fieldErrors;
    return;
  }
  errors.value = {};
};
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <VInput v-model="form.email" label="Work Email" type="email" :error="errors.email?.[0]" />
    <VSelect v-model="form.role" label="Role" :options="['Admin', 'Editor', 'Viewer']" />
    <VButton type="submit">Invite Member</VButton>
  </form>
</template>
```

---

## 4. Data Table (`VDataTable` — TanStack Table v9)

Supports sorting, search, density switcher, column visibility, saved views, custom CSV/Excel export builder, row selection, and bulk actions.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { VBadge, VButton, VDataTable } from '@/components/ui';

const selected = ref<string[]>([]);
const rows = ref([
  { id: '1', name: 'Alya Rahman', role: 'Admin', status: 'Active' },
  { id: '2', name: 'Budi Santoso', role: 'Editor', status: 'Pending' }
]);
const columns = [
  { key: 'name', label: 'Member', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' }
];
</script>

<template>
  <VDataTable
    v-model:selected="selected"
    :rows="rows"
    :columns="columns"
    selectable
    searchable
    exportable
    saved-views
  >
    <template #cell-status="{ row }">
      <VBadge :variant="row.status === 'Active' ? 'success' : 'warning'">{{ row.status }}</VBadge>
    </template>
    <template #bulk-actions="{ clear }">
      <VButton size="xs" @click="clear()">Approve Selected</VButton>
    </template>
  </VDataTable>
</template>
```

---

## 5. Modals & Drawers (`VModal`, `VDrawer`)

```vue
<VModal v-model:open="open" title="Create Project" description="Set up a new workspace." size="md">
  <VInput v-model="projectName" label="Project Name" />
  <template #footer>
    <VButton variant="secondary" @click="open = false">Cancel</VButton>
    <VButton @click="createProject">Create</VButton>
  </template>
</VModal>

<VDrawer v-model:open="drawerOpen" title="Inspect Member" subtitle="Role & audit activity">
  <!-- drawer body -->
</VDrawer>
```

---

## 6. Vuetify-Style Tabs (`VTabs`)

Supports smooth GPU-animated sliding indicators (`variant="pill"` or `variant="underline"`), optional `icon`, `grow` full-width layout, `orientation="vertical"`, and WAI-ARIA keyboard navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`).

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Bell, Shield, User } from '@lucide/vue';
import { VTabs } from '@/components/ui';

const tab = ref('profile');
const items = [
  { value: 'profile', label: 'Profile', icon: User },
  { value: 'security', label: 'Security', icon: Shield, badge: 2 },
  { value: 'alerts', label: 'Alerts', icon: Bell }
];
</script>

<template>
  <VTabs v-model="tab" :items="items" variant="pill" />
  <VTabs v-model="tab" :items="items" variant="underline" grow />
  <VTabs v-model="tab" :items="items" variant="underline" orientation="vertical" />
</template>
```

---

## 7. RBAC / ABAC Permissions (`@casl/ability` 7 + `@casl/vue` 3)

```vue
<script setup lang="ts">
import { Can } from '@casl/vue';
import { useAbility } from '@/composables/useAbility';

const { can, cannot, casl } = useAbility();
// Supports both CASL syntax can('delete', 'users') and RBAC syntax can('users:delete')
</script>

<template>
  <VButton v-if="can('create', 'invoices')">New Invoice</VButton>
  <Can I="delete" a="users">
    <VButton variant="danger">Delete User</VButton>
  </Can>
</template>
```

---

## Component Layers Overview

| Layer          | Directory                       | Examples                                                                                                                                                                         |
| :------------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primitives** | `src/components/ui/primitives/` | `VButton`, `VInput`, `VBadge`, `VCard`, `VCheckbox`, `VSwitch`, `VProgress`, `VCurrencyInput`, `VOtpInput`, `VCopyButton`                                                        |
| **Navigation** | `src/components/ui/navigation/` | `VPageHeader`, `VBreadcrumb`, `VTabs`, `VSegmented`, `VPagination`, `VStepper`, `VDocStatusBar`, `VStickyActionBar`                                                              |
| **Overlays**   | `src/components/ui/overlays/`   | `VDialogHost`, `VConfirmDialog`, `VModal`, `VDrawer`, `VPopover`, `VDropdown`, `VTooltip`, `VAlert`, `VStatusBar`, `VToaster`                                                    |
| **Widgets**    | `src/components/ui/widgets/`    | `VDataTable`, `VSelect`, `VMultiSelect`, `VDatePicker`, `VDateRangePicker`, `VEChart`, `VRichEditor`, `VLineItemsGrid`, `VPdfViewer`, `VBarcode`, `VDataMatrix`, `VSignaturePad` |
| **Shells**     | `src/components/ui/shells/`     | `VAuthShell`, `VErrorPage`                                                                                                                                                       |
