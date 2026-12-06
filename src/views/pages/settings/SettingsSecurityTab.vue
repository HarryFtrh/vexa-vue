<script setup lang="ts">
import { ref } from 'vue';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import { VBadge, VButton, VCopyButton, VInput } from '@/components/ui';
import { Fingerprint, KeyRound, Plus, ShieldCheck } from '@lucide/vue';

const currentPassword = ref('');
const newPassword = ref('');
const totpEnabled = ref(true);
const totpSecret = ref('JBSW Y3DP EHPK 3PXP');
const passkeys = ref([
  { id: 'pk-1', name: 'Windows Hello · DESKTOP-J1VCHR1', addedAt: '2026-10-12' },
  { id: 'pk-2', name: 'YubiKey 5C NFC Hardware Key', addedAt: '2026-11-01' }
]);

const updatePassword = () => {
  currentPassword.value = '';
  newPassword.value = '';
  toast.success('Password updated', { description: 'Security credentials persisted.' });
};

const toggleTotp = async () => {
  if (totpEnabled.value) {
    const ok = await dialog.confirm({
      title: 'Disable Two-Factor Authentication?',
      description: 'Your account will no longer require a TOTP verification code on sign-in.',
      tone: 'warning',
      confirmText: 'Disable 2FA'
    });
    if (!ok) return;
  }
  totpEnabled.value = !totpEnabled.value;
  toast.success(totpEnabled.value ? 'TOTP 2FA enabled' : 'TOTP 2FA disabled', {
    description: 'Updated TOTP Authenticator configuration.'
  });
};

const registerPasskey = () => {
  const item = {
    id: `pk-${Date.now()}`,
    name: `Passkey Credential #${passkeys.value.length + 1}`,
    addedAt: new Date().toISOString().slice(0, 10)
  };
  passkeys.value = [item, ...passkeys.value];
  toast.success('Passkey registered', {
    description: `${item.name} registered via WebAuthn Passkey.`
  });
};
</script>

<template>
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
    <div class="vexa-card space-y-4 p-6">
      <div class="flex items-center gap-2">
        <KeyRound class="text-primary" :size="17" />
        <h2 class="text-sm font-semibold">Change Password</h2>
      </div>
      <form class="space-y-4" @submit.prevent="updatePassword">
        <VInput v-model="currentPassword" label="Current Password" type="password" placeholder="••••••••" />
        <VInput v-model="newPassword" label="New Password" type="password" placeholder="Minimum 8 chars" />
        <VButton type="submit" variant="primary" size="md">Update Password</VButton>
      </form>
    </div>

    <div class="space-y-5">
      <div class="vexa-card space-y-3 p-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <ShieldCheck class="text-success" :size="17" />
            <h2 class="text-sm font-semibold">Two-Factor Authentication (TOTP)</h2>
          </div>
          <VBadge :variant="totpEnabled ? 'success' : 'neutral'">
            {{ totpEnabled ? 'Enabled' : 'Disabled' }}
          </VBadge>
        </div>
        <p class="text-secondary text-xs">
          RFC 6238 Authenticator secret (<code class="font-mono">RFC 6238 TOTP</code>):
        </p>
        <div class="bg-subtle border-border flex items-center justify-between rounded-lg border px-3 py-2">
          <code class="font-mono text-xs font-semibold">{{ totpSecret }}</code>
          <VCopyButton
            :value="totpSecret"
            label="Copy Key"
            size="xs"
            variant="ghost"
            @copied="toast.success('TOTP secret copied')"
          />
        </div>
        <div class="flex items-center gap-3 pt-1">
          <VButton variant="secondary" size="sm" @click="toggleTotp">
            {{ totpEnabled ? 'Disable 2FA' : 'Enable 2FA' }}
          </VButton>
          <router-link to="/auth/two-factor" class="text-primary text-xs font-medium">
            Test 2FA Challenge →
          </router-link>
        </div>
      </div>

      <div class="vexa-card space-y-3 p-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Fingerprint class="text-primary" :size="17" />
            <h2 class="text-sm font-semibold">Hardware &amp; Biometric Passkeys</h2>
          </div>
          <VButton variant="secondary" size="xs" @click="registerPasskey">
            <Plus :size="13" /> Add Passkey
          </VButton>
        </div>
        <div class="border-border divide-y rounded-lg border">
          <div
            v-for="pk in passkeys"
            :key="pk.id"
            class="flex items-center justify-between px-3.5 py-2.5 text-xs"
          >
            <span class="font-medium">{{ pk.name }}</span>
            <span class="font-mono-num text-muted">Added {{ pk.addedAt }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
