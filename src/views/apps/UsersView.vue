<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import type { UserRecord } from '@/data';
import { VexaValidationError } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { useTenant } from '@/composables/useTenant';
import { toast } from '@/composables/useToast';
import {
  VAlert,
  VAvatar,
  VBadge,
  VButton,
  VConfirmDialog,
  VEmptyState,
  VInput,
  VModal,
  VPageHeader,
  VSearchInput,
  VSelect,
  VStatCard
} from '@/components/ui';
import { Plus, Trash2, Users, UserCheck, UserPlus, Clock, Loader2 } from '@lucide/vue';

const { tenant } = useTenant();

const users = ref<UserRecord[]>([]);
const total = ref(0);
const loading = ref(false);
const search = ref('');
const roleFilter = ref('All');
const statusFilter = ref('All');
const modalOpen = ref(false);
const deleteTarget = ref<UserRecord | null>(null);
const deleting = ref(false);
const formErrors = ref<Record<string, string[]>>({});
const formMessage = ref('');

const roleOptions = ['Admin', 'Editor', 'Author', 'Maintainer', 'Subscriber'];
const planOptions = ['Enterprise', 'Team', 'Company', 'Basic'];

const form = ref({
  name: '',
  email: '',
  role: 'Editor' as UserRecord['role'],
  plan: 'Team' as UserRecord['plan'],
  status: 'Active' as UserRecord['status'],
  country: 'Indonesia'
});

const loadUsers = async () => {
  loading.value = true;
  try {
    const res = await vexaClient.users.list({
      search: search.value,
      role: roleFilter.value,
      status: statusFilter.value,
      per_page: 50
    });
    users.value = res.data;
    total.value = res.meta.total;
  } finally {
    loading.value = false;
  }
};

const addUser = async () => {
  formErrors.value = {};
  formMessage.value = '';
  try {
    const res = await vexaClient.users.create({ ...form.value });
    form.value = {
      name: '',
      email: '',
      role: 'Editor',
      plan: 'Team',
      status: 'Active',
      country: 'Indonesia'
    };
    modalOpen.value = false;
    await loadUsers();
    toast.success('User created', { description: `${res.data.name} added to ${tenant.tenantName}.` });
  } catch (err) {
    if (err instanceof VexaValidationError) {
      formErrors.value = err.errors;
      formMessage.value = err.message;
      toast.error(`Validation failed (${err.status})`, { description: err.message });
    } else {
      toast.error('Failed to create user', { description: 'Check your API connection.' });
    }
  }
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  deleting.value = true;
  const target = deleteTarget.value;
  try {
    await vexaClient.users.remove(target.id);
    deleteTarget.value = null;
    await loadUsers();
    toast.success('User removed', { description: `${target.name} (${target.email})` });
  } catch {
    toast.error('Failed to remove user');
  } finally {
    deleting.value = false;
  }
};

watch([search, roleFilter, statusFilter, () => tenant.tenantId, () => tenant.locationId], loadUsers);
onMounted(loadUsers);
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Users & Members"
      :subtitle="`Scoped to ${tenant.tenantName} (${tenant.locationName})`"
    >
      <template #actions>
        <VBadge :variant="vexaClient.mode === 'live' ? 'success' : 'neutral'">
          SDK: {{ vexaClient.mode === 'live' ? 'Live API' : 'Mock Mode' }}
        </VBadge>
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <VStatCard label="Total Users" :value="total" hero>
        <template #icon><Users :size="15" /></template>
      </VStatCard>
      <VStatCard label="Active" :value="users.filter((u) => u.status === 'Active').length" tone="success">
        <template #icon><UserCheck :size="15" /></template>
      </VStatCard>
      <VStatCard label="Pending" :value="users.filter((u) => u.status === 'Pending').length" tone="warning">
        <template #icon><Clock :size="15" /></template>
      </VStatCard>
      <VStatCard
        label="Enterprise Plans"
        :value="users.filter((u) => u.plan === 'Enterprise').length"
        tone="info"
      >
        <template #icon><UserPlus :size="15" /></template>
      </VStatCard>
    </div>

    <div class="vexa-card p-5">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-1 flex-wrap items-center gap-2.5">
          <div class="w-full max-w-xs flex-1 sm:w-auto sm:min-w-[200px]">
            <VSearchInput v-model="search" placeholder="Search user..." />
          </div>
          <VSelect v-model="roleFilter" :options="[{ value: 'All', label: 'All Roles' }, ...roleOptions]" />
          <VSelect
            v-model="statusFilter"
            :options="[{ value: 'All', label: 'All Status' }, 'Active', 'Pending', 'Inactive']"
          />
          <Loader2 v-if="loading" :size="15" class="animate-spin" style="color: var(--primary)" />
        </div>
        <VButton @click="modalOpen = true"> <Plus :size="14" /> Add User </VButton>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr
              class="border-b text-[10px] tracking-wider uppercase"
              style="border-color: var(--border-color); color: var(--text-muted)"
            >
              <th class="pb-2.5 pl-2">User</th>
              <th class="pb-2.5">Role</th>
              <th class="pb-2.5">Plan</th>
              <th class="pb-2.5">Billing</th>
              <th class="pb-2.5">Status</th>
              <th class="pr-2 pb-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            <tr v-for="u in users" :key="u.id" class="vexa-table-row">
              <td class="py-3 pl-2">
                <div class="flex items-center gap-2.5">
                  <VAvatar :initials="u.initials" :color="u.avatarBg" />
                  <div>
                    <p class="font-semibold">{{ u.name }}</p>
                    <p class="text-[11px]" style="color: var(--text-muted)">{{ u.email }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3">{{ u.role }}</td>
              <td class="py-3 font-medium">{{ u.plan }}</td>
              <td class="py-3" style="color: var(--text-secondary)">{{ u.billing }}</td>
              <td class="py-3">
                <VBadge
                  :variant="
                    u.status === 'Active' ? 'success' : u.status === 'Pending' ? 'warning' : 'neutral'
                  "
                >
                  {{ u.status }}
                </VBadge>
              </td>
              <td class="py-3 pr-2 text-right">
                <button
                  type="button"
                  class="cursor-pointer rounded-md p-1.5 transition hover:opacity-80"
                  style="color: var(--danger)"
                  title="Delete user"
                  @click="deleteTarget = u"
                >
                  <Trash2 :size="14" />
                </button>
              </td>
            </tr>
            <tr v-if="!loading && users.length === 0">
              <td colspan="6">
                <VEmptyState
                  title="No users found"
                  description="No members match your current search or role/status filters."
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <VModal
      v-model:open="modalOpen"
      title="Add New User"
      description="Validated with Zod schema and HTTP 422 field error mapping."
    >
      <form class="space-y-3.5" @submit.prevent="addUser">
        <VAlert v-if="formMessage" variant="danger" :description="formMessage" />
        <VInput
          v-model="form.name"
          label="Full Name"
          placeholder="e.g. Reza Mahendra"
          :error="formErrors.name"
        />
        <VInput
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="reza@company.com"
          :error="formErrors.email"
        />
        <div class="grid grid-cols-2 gap-3">
          <VSelect v-model="form.role" label="Role" :options="roleOptions" />
          <VSelect v-model="form.plan" label="Plan" :options="planOptions" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <VButton variant="secondary" @click="modalOpen = false">Cancel</VButton>
          <VButton type="submit">Create User</VButton>
        </div>
      </form>
    </VModal>

    <VConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Remove User"
      :description="
        deleteTarget ? `Remove ${deleteTarget.name} (${deleteTarget.email}) from ${tenant.tenantName}?` : ''
      "
      confirm-text="Remove User"
      :loading="deleting"
      @update:open="(val) => !val && (deleteTarget = null)"
      @confirm="confirmDelete"
    />
  </div>
</template>
