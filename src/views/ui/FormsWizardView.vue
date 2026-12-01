<script setup lang="ts">
import { ref } from 'vue';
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
          <VInput v-model="form.username" label="Username" placeholder="johndoe" required />
          <VInput v-model="form.email" label="Email" type="email" placeholder="john@vexa.dev" required />
        </div>

        <div v-else-if="step === 2" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput v-model="form.firstName" label="First Name" placeholder="John" required />
          <VInput v-model="form.lastName" label="Last Name" placeholder="Doe" required />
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

        <div class="flex items-center justify-between pt-2">
          <VButton variant="secondary" size="md" :disabled="step === 1" @click="step--"> Previous </VButton>
          <VButton v-if="step < 3" variant="primary" size="md" @click="nextStep"> Next Step </VButton>
          <VButton v-else variant="primary" size="md" @click="finish"> Submit </VButton>
        </div>
      </template>
    </div>
  </div>
</template>
