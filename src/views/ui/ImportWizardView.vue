<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  VAlert,
  VBadge,
  VButton,
  VCard,
  VCodeBlock,
  VDataTable,
  VInput,
  VNumberInput,
  VPageHeader,
  VProgress,
  VSelect,
  VStepper,
  VSwitch,
  VTabs,
  VTextarea
} from '@/components/ui';
import { dialog } from '@/composables/useDialog';
import { CheckCircle2, FileSpreadsheet, Play, Upload } from '@lucide/vue';

type PreviewRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Valid' | 'Error';
  issue: string;
};

const activeTab = ref('csv');
const step = ref(1);
const csvInput = ref(`full_name,email_address,role_name
Budi Santoso,budi@nusantara.co.id,Admin
Siti Rahma,siti@vexa.dev,Manager
Andi Wijaya,invalid-email,Editor
Rina Kusuma,rina@jakarta.id,Viewer`);

const mapName = ref('full_name');
const mapEmail = ref('email_address');
const mapRole = ref('role_name');
const importing = ref(false);
const importPct = ref(0);
const importDone = ref(false);

const parsedRaw = computed(() => {
  const lines = csvInput.value
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { headers: [] as string[], records: [] as Record<string, string>[] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const records = lines.slice(1).map((line) => {
    const cells = line.split(',').map((c) => c.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = cells[i] ?? '';
    });
    return obj;
  });
  return { headers, records };
});

const validatedRows = computed<PreviewRow[]>(() =>
  parsedRaw.value.records.map((rec, idx) => {
    const name = rec[mapName.value] ?? '';
    const email = rec[mapEmail.value] ?? '';
    const role = rec[mapRole.value] || 'Viewer';
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const issue = !name ? 'Missing name' : !validEmail ? 'Invalid email format' : '—';
    return {
      id: `row-${idx + 1}`,
      name: name || '(empty)',
      email: email || '(empty)',
      role,
      status: issue === '—' ? 'Valid' : 'Error',
      issue
    };
  })
);

const validCount = computed(() => validatedRows.value.filter((r) => r.status === 'Valid').length);
const errorCount = computed(() => validatedRows.value.filter((r) => r.status === 'Error').length);

const previewCols = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Validation' },
  { key: 'issue', label: 'Detail' }
];

const runBatchImport = async () => {
  if (validCount.value === 0) {
    dialog.error('Nothing to import', 'No valid rows to import.');
    return;
  }
  importing.value = true;
  importDone.value = false;
  importPct.value = 15;
  for (const pct of [42, 74, 100]) {
    await new Promise((r) => setTimeout(r, 260));
    importPct.value = pct;
  }
  importing.value = false;
  importDone.value = true;
};

// Dynamic Schema Form Builder state
interface SchemaField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'number' | 'switch';
  options?: string[];
}

const schemaFields: SchemaField[] = [
  { key: 'workspaceName', label: 'Workspace Name', type: 'text' },
  {
    key: 'region',
    label: 'Primary Region',
    type: 'select',
    options: ['ap-southeast-3', 'ap-southeast-1', 'us-east-1']
  },
  { key: 'maxSeats', label: 'Seat Limit', type: 'number' },
  { key: 'enforceSso', label: 'Enforce SAML SSO', type: 'switch' }
];

const formState = ref<Record<string, string | number | boolean>>({
  workspaceName: 'Vexa Labs Inc.',
  region: 'ap-southeast-3',
  maxSeats: 25,
  enforceSso: true
});

const outputJson = computed(() => JSON.stringify(formState.value, null, 2));
const schemaState = ref<'idle' | 'success'>('idle');
const validateSchemaForm = () => {
  schemaState.value = 'success';
  setTimeout(() => {
    schemaState.value = 'idle';
  }, 2000);
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Bulk CSV Import & Schema Builder"
      subtitle="CSV column mapping, validation, and schema-driven forms."
    />

    <VTabs
      v-model="activeTab"
      :items="[
        { value: 'csv', label: 'Bulk CSV Import Wizard' },
        { value: 'schema', label: 'Dynamic Schema Form Builder' }
      ]"
    />

    <!-- CSV Bulk Import Wizard -->
    <div v-if="activeTab === 'csv'" class="space-y-5">
      <VCard padding="md">
        <VStepper
          clickable
          :current="step"
          :steps="[
            { title: 'Upload / Paste CSV', description: 'Raw tabular source' },
            { title: 'Map Columns', description: 'Match headers to fields' },
            { title: 'Validate & Commit', description: 'Per-row schema check' }
          ]"
          @select="step = $event"
        />
      </VCard>

      <VCard
        v-if="step === 1"
        title="Step 1 · Source CSV Data"
        subtitle="Paste CSV rows below (first line = column headers)"
      >
        <div class="space-y-4">
          <VTextarea v-model="csvInput" label="CSV Payload" :rows="7" />
          <div class="flex items-center justify-between">
            <span class="text-muted flex items-center gap-1.5 font-mono text-xs">
              <FileSpreadsheet :size="14" /> Detected {{ parsedRaw.headers.length }} columns ·
              {{ parsedRaw.records.length }} rows
            </span>
            <VButton variant="primary" size="sm" @click="step = 2">Continue to Mapping</VButton>
          </div>
        </div>
      </VCard>

      <VCard
        v-else-if="step === 2"
        title="Step 2 · Map CSV Headers"
        subtitle="Bind source columns to target Vexa user attributes"
      >
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <VSelect v-model="mapName" label="Full Name Field" :options="parsedRaw.headers" />
          <VSelect v-model="mapEmail" label="Email Field" :options="parsedRaw.headers" />
          <VSelect v-model="mapRole" label="Role Field" :options="parsedRaw.headers" />
        </div>
        <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
          <VButton variant="secondary" size="sm" @click="step = 1">Back</VButton>
          <VButton variant="primary" size="sm" @click="step = 3">Validate Rows</VButton>
        </div>
      </VCard>

      <VCard
        v-else
        title="Step 3 · Row Validation & Batch Commit"
        subtitle="Invalid rows are highlighted and skipped safely during commit"
      >
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <VBadge variant="success">{{ validCount }} Valid</VBadge>
            <VBadge v-if="errorCount > 0" variant="danger">{{ errorCount }} Error(s)</VBadge>
          </div>

          <VDataTable :columns="previewCols" :rows="validatedRows">
            <template #cell-status="{ value }">
              <VBadge :variant="value === 'Valid' ? 'success' : 'danger'">{{ value }}</VBadge>
            </template>
            <template #cell-issue="{ value }">
              <span class="text-xs" :class="value === '—' ? 'text-muted' : 'text-danger'">
                {{ value }}
              </span>
            </template>
          </VDataTable>

          <VProgress
            v-if="importing || importDone"
            :value="importPct"
            label="Batch Commit Progress"
            show-value
          />

          <VAlert
            v-if="importDone"
            variant="success"
            title="Import Complete"
            :description="`${validCount} user records were committed to workspace storage.`"
          />

          <div class="flex flex-wrap items-center justify-between gap-2">
            <VButton variant="secondary" size="sm" @click="step = 2">Back to Mapping</VButton>
            <VButton variant="primary" size="sm" :disabled="importing" @click="runBatchImport">
              <CheckCircle2 v-if="importDone" :size="14" />
              <Upload v-else :size="14" />
              {{ importing ? 'Importing...' : `Commit ${validCount} Valid Rows` }}
            </VButton>
          </div>
        </div>
      </VCard>
    </div>

    <!-- Dynamic Schema Form Builder -->
    <div v-else class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <VCard
        class="lg:col-span-7"
        title="Rendered Form (Schema-Driven)"
        subtitle="Generated automatically from a typed field schema array"
      >
        <div class="space-y-4">
          <template v-for="field in schemaFields" :key="field.key">
            <VInput
              v-if="field.type === 'text'"
              :model-value="String(formState[field.key])"
              :label="field.label"
              @update:model-value="formState[field.key] = $event"
            />
            <VSelect
              v-else-if="field.type === 'select'"
              :model-value="String(formState[field.key])"
              :label="field.label"
              :options="field.options ?? []"
              @update:model-value="formState[field.key] = $event"
            />
            <VNumberInput
              v-else-if="field.type === 'number'"
              :model-value="Number(formState[field.key])"
              :label="field.label"
              :min="1"
              :max="500"
              suffix="seats"
              @update:model-value="formState[field.key] = $event"
            />
            <VSwitch
              v-else
              :model-value="Boolean(formState[field.key])"
              :label="field.label"
              @update:model-value="formState[field.key] = $event"
            />
          </template>
          <div class="pt-2">
            <VButton
              variant="primary"
              size="sm"
              :state="schemaState"
              state-label="Schema Validated"
              @click="validateSchemaForm"
            >
              <Play :size="13" /> Validate &amp; Submit
            </VButton>
          </div>
        </div>
      </VCard>

      <VCard
        class="lg:col-span-5"
        title="Live Serialized Output"
        subtitle="Real-time JSON payload bound to schema fields"
      >
        <VCodeBlock label="JSON Output" :code="outputJson" />
      </VCard>
    </div>
  </div>
</template>
