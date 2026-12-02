<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { dragAndDrop } from '@formkit/drag-and-drop';
import { GripVertical } from '@lucide/vue';
import {
  VAlert,
  VButton,
  VCard,
  VCheckbox,
  VDatePicker,
  VFileUpload,
  VInput,
  VPageHeader,
  VSelect,
  VSignaturePad,
  VStepper
} from '@/components/ui';
import type { DateRangeValue } from '@/utils/theme';
import { vexaClient } from '@/sdk/instance';

const handleUpload = async (file: File, onProgress: (pct: number) => void) => {
  await vexaClient.storage.presignAndUpload(file, onProgress);
};

const wizardSteps = [
  { title: 'Account Details', description: 'Setup credentials' },
  { title: 'Personal Info', description: 'Profile & region' },
  { title: 'Review & Submit', description: 'Confirm setup' }
];

const step = ref(1);
const submitted = ref(false);
const error = ref('');
const launchDate = ref('2026-11-28');
const sprintRange = ref<DateRangeValue>({ start: '2026-11-21', end: '2026-11-28' });
const phoneMasked = ref('+62 812-3456-7890');
const taxIdMasked = ref('01.234.567.8-901.000');
const cardMasked = ref('4532 8910 2234 9081');
const signatureData = ref('');
const priorityListEl = ref<HTMLElement | null>(null);
const priorityItems = ref([
  { id: 'p1', label: 'Verify domain DNS & SSL certificate', tag: 'Infra' },
  { id: 'p2', label: 'Configure RBAC roles & tenant isolation', tag: 'Security' },
  { id: 'p3', label: 'Connect billing webhook & invoice PDF', tag: 'Billing' },
  { id: 'p4', label: 'Invite workspace administrators', tag: 'Team' }
]);

onMounted(() => {
  if (!priorityListEl.value) return;
  dragAndDrop({
    parent: priorityListEl.value,
    getValues: () => priorityItems.value,
    setValues: (next) => {
      priorityItems.value = next;
    }
  });
});

const form = ref({
  username: '',
  email: '',
  firstName: '',
  lastName: '',
  country: 'Indonesia',
  plan: 'Enterprise',
  newsletter: true
});

const nextStep = () => {
  error.value = '';
  if (step.value === 1 && (!form.value.username.trim() || !form.value.email.trim())) {
    error.value = 'Please fill in both username and email.';
    return;
  }
  if (step.value === 2 && (!form.value.firstName.trim() || !form.value.lastName.trim())) {
    error.value = 'Please enter your first and last name.';
    return;
  }
  step.value++;
};

const finish = () => {
  submitted.value = true;
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Forms & Wizard"
      subtitle="Multi-step onboarding wizard, DatePicker, and reusable form controls"
    />

    <VCard
      title="DatePicker & Upload Controls"
      subtitle="Single date, date range picker, and presigned uploads"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-semibold">Target Launch Date</label>
            <VDatePicker v-model="launchDate" mode="single" placeholder="Pick a date" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold">Reporting Date Range</label>
            <VDatePicker v-model="sprintRange" mode="range" placeholder="Pick date range" />
          </div>
        </div>
        <div class="border-t pt-3" style="border-color: var(--border-color)">
          <label class="mb-2 block text-xs font-semibold">Attachments (Upload with Progress)</label>
          <VFileUpload :on-upload="handleUpload" />
        </div>
      </div>
    </VCard>

    <div class="vexa-card space-y-6 p-6">
      <VStepper :steps="wizardSteps" :current="step" :completed="submitted" />

      <div
        v-if="submitted"
        class="space-y-3 rounded-xl p-6 text-center"
        style="background: var(--success-soft); color: var(--success)"
      >
        <p class="text-lg font-bold">Account Onboarding Complete! 🎉</p>
        <p class="text-sm">
          Welcome aboard, {{ form.firstName }} {{ form.lastName }} ({{ form.email }}) — {{ form.plan }} Plan.
        </p>
        <VButton
          variant="primary"
          size="md"
          @click="
            submitted = false;
            step = 1;
          "
        >
          Reset Wizard
        </VButton>
      </div>

      <template v-else>
        <VAlert v-if="error" variant="danger" :description="error" />

        <div v-if="step === 1" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput v-model="form.username" label="Username" floating required />
          <VInput v-model="form.email" label="Email" type="email" floating required />
        </div>

        <div v-else-if="step === 2" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput v-model="form.firstName" label="First Name" floating required />
          <VInput v-model="form.lastName" label="Last Name" floating required />
          <VSelect
            v-model="form.country"
            label="Country"
            :options="['Indonesia', 'Singapore', 'United States', 'Japan']"
          />
          <VSelect
            v-model="form.plan"
            label="Workspace Plan"
            :options="['Basic', 'Standard', 'Enterprise']"
          />
        </div>

        <div v-else class="space-y-3 rounded-xl p-4 text-sm" style="background: var(--bg-subtle)">
          <p><strong>Username:</strong> {{ form.username }}</p>
          <p><strong>Email:</strong> {{ form.email }}</p>
          <p><strong>Full Name:</strong> {{ form.firstName }} {{ form.lastName }}</p>
          <p><strong>Country:</strong> {{ form.country }}</p>
          <p><strong>Plan:</strong> {{ form.plan }}</p>
          <div class="pt-2">
            <VCheckbox v-model="form.newsletter" label="Subscribe to Vexa release updates" />
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
          <VButton variant="secondary" size="md" :disabled="step === 1" @click="step--"> Previous </VButton>
          <VButton v-if="step < 3" variant="primary" size="md" @click="nextStep"> Next Step </VButton>
          <VButton v-else variant="primary" size="md" @click="finish"> Submit </VButton>
        </div>
      </template>
    </div>

    <!-- Masked Inputs, Drag-and-Drop Priority & Digital Signature -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <VCard
        title="Input Masks (Maska)"
        subtitle="Auto-formatted floating inputs for phone, tax ID, and card"
      >
        <div class="space-y-4">
          <VInput v-model="phoneMasked" label="Phone Number (ID)" mask="+62 ###-####-####" floating />
          <VInput v-model="taxIdMasked" label="Tax ID / VAT Number" mask="##.###.###.#-###.###" floating />
          <VInput v-model="cardMasked" label="Corporate Card" mask="#### #### #### ####" floating />
        </div>
      </VCard>

      <VCard
        title="Digital Signature (Signature Pad)"
        subtitle="HiDPI canvas with theme-adaptive ink, undo, and PNG export"
      >
        <VSignaturePad v-model="signatureData" label="Authorized Signatory" :height="156" />
      </VCard>
    </div>

    <VCard
      title="Sortable Launch Checklist (@formkit/drag-and-drop)"
      subtitle="Drag items to reorder onboarding priority (desktop & touch)"
    >
      <ul ref="priorityListEl" class="space-y-2">
        <li
          v-for="item in priorityItems"
          :key="item.id"
          class="vexa-table-row flex cursor-grab items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs active:cursor-grabbing"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <span class="flex items-center gap-2.5 font-medium">
            <GripVertical :size="14" style="color: var(--text-muted)" />
            {{ item.label }}
          </span>
          <span
            class="rounded-md border px-2 py-0.5 font-mono text-[10px]"
            style="
              border-color: var(--border-color);
              color: var(--text-muted);
              background-color: var(--bg-card);
            "
          >
            {{ item.tag }}
          </span>
        </li>
      </ul>
    </VCard>
  </div>
</template>
