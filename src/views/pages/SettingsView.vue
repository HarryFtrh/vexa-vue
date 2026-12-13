<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppearanceStudio from '@/components/layout/AppearanceStudio.vue';
import SettingsSecurityTab from './settings/SettingsSecurityTab.vue';
import SettingsApiKeysTab from './settings/SettingsApiKeysTab.vue';
import { VButton, VInput, VPageHeader, VStatusBar, VSwitch, VTabs } from '@/components/ui';
import { dialog } from '@/composables/useDialog';

type SettingsTab = 'account' | 'appearance' | 'security' | 'api-keys' | 'notifications';

const tabs: Array<{ value: SettingsTab; label: string }> = [
  { value: 'account', label: 'Account' },
  { value: 'appearance', label: 'Appearance & Theme' },
  { value: 'security', label: 'Security & 2FA' },
  { value: 'api-keys', label: 'API Keys & Webhooks' },
  { value: 'notifications', label: 'Notifications' }
];

const route = useRoute();
const resolveTab = (raw: unknown): SettingsTab => {
  const val = typeof raw === 'string' ? raw : '';
  return tabs.some((t) => t.value === val) ? (val as SettingsTab) : 'account';
};

const tab = ref<SettingsTab>(resolveTab(route.query.tab));
watch(
  () => route.query.tab,
  (next) => {
    if (next) tab.value = resolveTab(next);
  }
);

const profile = ref({
  firstName: 'Harry',
  lastName: 'Prasetyo',
  email: 'harry@vexa.dev',
  org: 'Vexa Enterprise HQ'
});
const notif = ref({ invoices: true, digest: true, alerts: true });

const saveBtnState = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('saved');
const lastSavedAt = ref('Just now');

const save = () => {
  saveBtnState.value = 'loading';
  saveStatus.value = 'saving';
  lastSavedAt.value = '';
  setTimeout(() => {
    saveBtnState.value = 'success';
    saveStatus.value = 'saved';
    lastSavedAt.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    dialog.alert({
      title: 'Changes Saved',
      description: 'Your account profile has been updated.',
      tone: 'success',
      timer: 1800
    });
    setTimeout(() => {
      saveBtnState.value = 'idle';
    }, 1800);
  }, 450);
};
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="Workspace Settings"
      subtitle="Manage account profile, password, two-factor auth, passkeys, and API tokens."
    />

    <VTabs v-model="tab" variant="underline" :items="tabs" />

    <AppearanceStudio v-if="tab === 'appearance'" />

    <div v-else-if="tab === 'account'" class="vexa-card p-6">
      <form class="space-y-4" @submit.prevent="save">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <VInput v-model="profile.firstName" label="First Name" />
          <VInput v-model="profile.lastName" label="Last Name" />
          <VInput v-model="profile.email" label="Email" type="email" />
          <VInput v-model="profile.org" label="Organization" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <VButton
            type="submit"
            variant="primary"
            size="md"
            :state="saveBtnState"
            :state-label="
              saveBtnState === 'loading' ? 'Saving...' : saveBtnState === 'success' ? 'Saved' : ''
            "
          >
            Save Changes
          </VButton>
          <VStatusBar :status="saveStatus" :timestamp="lastSavedAt" />
        </div>
      </form>
    </div>

    <SettingsSecurityTab v-else-if="tab === 'security'" />

    <SettingsApiKeysTab v-else-if="tab === 'api-keys'" />

    <div v-else class="vexa-card space-y-3 p-6 text-xs">
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Email notifications for new invoices</span>
        <VSwitch v-model="notif.invoices" aria-label="Email notifications for new invoices" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Weekly analytics digest</span>
        <VSwitch v-model="notif.digest" aria-label="Weekly analytics digest" />
      </div>
      <div class="border-border flex items-center justify-between rounded-lg border p-3.5">
        <span class="font-medium">Security alerts &amp; Dead-Letter Queue threshold warnings</span>
        <VSwitch v-model="notif.alerts" aria-label="Security alerts and DLQ warnings" />
      </div>
    </div>
  </div>
</template>
