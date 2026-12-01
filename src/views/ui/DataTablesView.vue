<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_USERS, type UserRecord } from '@/data';
import { exportToCsv, exportToExcel, type ExportColumn } from '@/sdk';
import { formatDate } from '@/utils/validation';
import { toast } from '@/composables/useToast';
import { VAvatar, VBadge, VButton, VDataTable, VPageHeader, VSegmented } from '@/components/ui';
import MemberInspectDrawer from '@/components/tables/MemberInspectDrawer.vue';
import VirtualEventFeed from '@/components/tables/VirtualEventFeed.vue';
import {
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  Crown,
  Download,
  Eye,
  Feather,
  FileSpreadsheet,
  Globe,
  Layers,
  PenTool,
  RefreshCw,
  Shield,
  User,
  Users,
  Wrench
} from '@lucide/vue';

type StatusFilter = 'All' | 'Active' | 'Pending' | 'Inactive';
type RoleFilter = 'All' | UserRecord['role'];

const users = ref<UserRecord[]>(INITIAL_USERS.map((u) => ({ ...u })));
const statusFilter = ref<StatusFilter>('All');
const roleFilter = ref<RoleFilter>('All');
const statusFilters: StatusFilter[] = ['All', 'Active', 'Pending', 'Inactive'];
const roleFilters: RoleFilter[] = ['All', 'Admin', 'Editor', 'Author', 'Maintainer', 'Subscriber'];
const pageSize = ref(5);
const striped = ref(false);
const loading = ref(false);
const selectedIds = ref<string[]>([]);
const copiedId = ref<string | null>(null);
const inspectedUser = ref<UserRecord | null>(null);
const drawerOpen = ref(false);

const columns = [
  { key: 'name', label: 'Member', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'plan', label: 'Plan', sortable: true },
  { key: 'country', label: 'Region', sortable: true },
  { key: 'joinedAt', label: 'Joined', sortable: true },
  { key: 'status', label: 'Status', sortable: true, align: 'right' as const },
  { key: 'actions', label: 'Actions', align: 'right' as const }
];

const roleIcon = (role: UserRecord['role']) => {
  if (role === 'Admin') return Shield;
  if (role === 'Editor') return PenTool;
  if (role === 'Author') return Feather;
  if (role === 'Maintainer') return Wrench;
  return User;
};

const roleAccent = (role: UserRecord['role']) => {
  if (role === 'Admin') return 'var(--primary)';
  if (role === 'Editor') return 'var(--info)';
  if (role === 'Author') return 'var(--warning)';
  if (role === 'Maintainer') return 'var(--success)';
  return 'var(--text-muted)';
};

const activeCount = computed(() => users.value.filter((u) => u.status === 'Active').length);
const activePct = computed(() => Math.round((activeCount.value / Math.max(1, users.value.length)) * 100));
const enterpriseCount = computed(() => users.value.filter((u) => u.plan === 'Enterprise').length);

const filtered = computed(() =>
  users.value.filter((u) => {
    const matchStatus = statusFilter.value === 'All' || u.status === statusFilter.value;
    const matchRole = roleFilter.value === 'All' || u.role === roleFilter.value;
    return matchStatus && matchRole;
  })
);

const openInspect = (u: UserRecord) => {
  inspectedUser.value = u;
  drawerOpen.value = true;
};

const copyEmail = async (u: UserRecord) => {
  try {
    await navigator.clipboard.writeText(u.email);
  } catch {
    // clipboard unavailable
  }
  copiedId.value = u.id;
  toast.success(`Copied ${u.email}`);
  window.setTimeout(() => {
    if (copiedId.value === u.id) copiedId.value = null;
  }, 1500);
};

const cycleStatus = (u: UserRecord) => {
  const order: UserRecord['status'][] = ['Active', 'Pending', 'Inactive'];
  u.status = order[(order.indexOf(u.status) + 1) % order.length];
  toast.info(`${u.name} marked as ${u.status}`);
};

const setInspectedStatus = (status: UserRecord['status']) => {
  if (!inspectedUser.value) return;
  inspectedUser.value.status = status;
  toast.success(`Updated ${inspectedUser.value.name} to ${status}`);
};

const bulkActivate = (clear: () => void) => {
  const set = new Set(selectedIds.value);
  let count = 0;
  users.value.forEach((u) => {
    if (set.has(u.id)) {
      u.status = 'Active';
      count += 1;
    }
  });
  toast.success(`Activated ${count} selected member${count > 1 ? 's' : ''}`);
  clear();
};

const exportColumns: ExportColumn<UserRecord>[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'plan', label: 'Plan' },
  { key: 'status', label: 'Status' },
  { key: 'country', label: 'Country' },
  { key: 'joinedAt', label: 'Joined' }
];

const exportCsv = (onlySelected = false) => {
  const target = onlySelected
    ? filtered.value.filter((u) => selectedIds.value.includes(u.id))
    : filtered.value;
  exportToCsv(onlySelected ? 'vexa-users-selected.csv' : 'vexa-users.csv', target, exportColumns);
  toast.success(`Exported ${target.length} records to CSV`);
};

const exportExcel = (onlySelected = false) => {
  const target = onlySelected
    ? filtered.value.filter((u) => selectedIds.value.includes(u.id))
    : filtered.value;
  exportToExcel(onlySelected ? 'vexa-users-selected.xls' : 'vexa-users.xls', target, 'Users', exportColumns);
  toast.success(`Exported ${target.length} records to Excel`);
};

const triggerSkeleton = () => {
  loading.value = true;
  window.setTimeout(() => (loading.value = false), 900);
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Data Tables"
      subtitle="Reusable VDataTable with instant search, 3-state sort, density, column toggles, bulk actions & row inspector."
    >
      <template #actions>
        <VButton variant="secondary" size="sm" @click="triggerSkeleton">
          <RefreshCw :size="13" :class="{ 'animate-spin': loading }" /> Skeleton
        </VButton>
        <VButton variant="secondary" size="sm" @click="exportExcel(false)">
          <FileSpreadsheet :size="14" /> Excel
        </VButton>
        <VButton size="sm" @click="exportCsv(false)"> <Download :size="14" /> Export CSV </VButton>
      </template>
    </VPageHeader>

    <div class="vexa-stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div class="vexa-card-interactive flex items-center justify-between p-4">
        <div>
          <p class="text-[11px] font-medium" style="color: var(--text-muted)">Directory Total</p>
          <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{{ users.length }}</p>
          <p class="mt-0.5 text-[10.5px]" style="color: var(--text-muted)">
            {{ filtered.length }} matching filters
          </p>
        </div>
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl"
          style="background-color: var(--primary-soft); color: var(--primary)"
        >
          <Users :size="18" />
        </div>
      </div>

      <div class="vexa-card-interactive flex items-center justify-between p-4">
        <div>
          <p class="text-[11px] font-medium" style="color: var(--text-muted)">Active Rate</p>
          <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{{ activePct }}%</p>
          <p class="mt-0.5 text-[10.5px]" style="color: var(--text-muted)">
            {{ activeCount }} active accounts
          </p>
        </div>
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl"
          style="background-color: var(--success-soft); color: var(--success)"
        >
          <CheckCircle2 :size="18" />
        </div>
      </div>

      <div class="vexa-card-interactive flex items-center justify-between p-4">
        <div>
          <p class="text-[11px] font-medium" style="color: var(--text-muted)">Enterprise Tier</p>
          <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{{ enterpriseCount }}</p>
          <p class="mt-0.5 text-[10.5px]" style="color: var(--text-muted)">Priority SLA seats</p>
        </div>
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl"
          style="background-color: var(--warning-soft); color: var(--warning)"
        >
          <Crown :size="18" />
        </div>
      </div>

      <div class="vexa-card-interactive flex items-center justify-between p-4">
        <div>
          <p class="text-[11px] font-medium" style="color: var(--text-muted)">Bulk Selection</p>
          <p class="font-mono-num mt-1 text-xl font-bold tracking-tight">{{ selectedIds.length }}</p>
          <p class="mt-0.5 text-[10.5px]" style="color: var(--text-muted)">
            {{ selectedIds.length > 0 ? 'Ready for bulk action' : 'Select rows to act' }}
          </p>
        </div>
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl"
          style="background-color: var(--info-soft); color: var(--info)"
        >
          <CheckSquare :size="18" />
        </div>
      </div>
    </div>

    <VDataTable
      v-model:selected-keys="selectedIds"
      :columns="columns"
      :rows="filtered"
      :loading="loading"
      :page-size="pageSize"
      :striped="striped"
      searchable
      search-placeholder="Search name, email, role, region..."
      density-toggle
      column-toggle
      selectable
      clickable-rows
      @row-click="openInspect"
    >
      <template #toolbar>
        <VSegmented v-model="statusFilter" :options="statusFilters" />
        <select v-model="roleFilter" aria-label="Filter by role" class="vexa-input h-8 px-2.5 text-xs">
          <option v-for="r in roleFilters" :key="r" :value="r">{{ r === 'All' ? 'All Roles' : r }}</option>
        </select>
        <button
          type="button"
          class="vexa-btn-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium"
          :style="
            striped
              ? {
                  borderColor: 'var(--primary)',
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)'
                }
              : {
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)'
                }
          "
          @click="striped = !striped"
        >
          <Layers :size="12" /> Zebra
        </button>
        <select v-model.number="pageSize" aria-label="Rows per page" class="vexa-input h-7 px-2 text-[11px]">
          <option :value="5">5 / page</option>
          <option :value="8">8 / page</option>
          <option :value="12">12 / page</option>
        </select>
      </template>

      <template #bulk-actions="{ clear }">
        <VButton size="xs" @click="bulkActivate(clear)"> <CheckCircle2 :size="12" /> Mark Active </VButton>
        <VButton variant="secondary" size="xs" @click="exportCsv(true)">
          <Download :size="12" /> CSV
        </VButton>
        <VButton variant="secondary" size="xs" @click="exportExcel(true)">
          <FileSpreadsheet :size="12" /> Excel
        </VButton>
      </template>

      <template #cell-name="{ row }">
        <div class="flex items-center gap-2.5">
          <VAvatar :initials="row.initials" :color="row.avatarBg" />
          <div class="min-w-0">
            <p class="truncate font-semibold tracking-tight">{{ row.name }}</p>
            <p class="truncate text-[11px]" style="color: var(--text-muted)">{{ row.email }}</p>
          </div>
        </div>
      </template>

      <template #cell-role="{ row }">
        <span
          class="inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-medium"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <component :is="roleIcon(row.role)" :size="12" :style="{ color: roleAccent(row.role) }" />
          {{ row.role }}
        </span>
      </template>

      <template #cell-plan="{ row }">
        <span
          v-if="row.plan === 'Enterprise'"
          class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style="
            border-color: color-mix(in srgb, var(--warning) 35%, transparent);
            background-color: var(--warning-soft);
            color: var(--warning);
          "
        >
          <Crown :size="11" /> Enterprise
        </span>
        <span v-else class="font-medium" style="color: var(--text-secondary)">{{ row.plan }}</span>
      </template>

      <template #cell-country="{ row }">
        <span class="inline-flex items-center gap-1.5" style="color: var(--text-secondary)">
          <Globe :size="12" style="color: var(--text-muted)" /> {{ row.country }}
        </span>
      </template>

      <template #cell-joinedAt="{ row }">
        <span
          class="font-mono-num inline-flex items-center gap-1.5 text-[11px]"
          style="color: var(--text-muted)"
        >
          <Calendar :size="12" /> {{ formatDate(row.joinedAt) }}
        </span>
      </template>

      <template #cell-status="{ row }">
        <VBadge
          :variant="row.status === 'Active' ? 'success' : row.status === 'Pending' ? 'warning' : 'neutral'"
          dot
        >
          {{ row.status }}
        </VBadge>
      </template>

      <template #cell-actions="{ row }">
        <div class="vexa-row-actions inline-flex items-center justify-end gap-1" @click.stop>
          <button
            type="button"
            title="Inspect"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border"
            style="
              border-color: var(--border-color);
              background-color: var(--bg-card);
              color: var(--text-secondary);
            "
            @click="openInspect(row)"
          >
            <Eye :size="13" />
          </button>
          <button
            type="button"
            title="Copy email"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border"
            :style="
              copiedId === row.id
                ? {
                    borderColor: 'var(--success)',
                    backgroundColor: 'var(--success-soft)',
                    color: 'var(--success)'
                  }
                : {
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-secondary)'
                  }
            "
            @click="copyEmail(row)"
          >
            <Check v-if="copiedId === row.id" :size="13" />
            <Copy v-else :size="13" />
          </button>
          <button
            type="button"
            title="Cycle status"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border"
            style="
              border-color: var(--border-color);
              background-color: var(--bg-card);
              color: var(--text-secondary);
            "
            @click="cycleStatus(row)"
          >
            <RefreshCw :size="12" />
          </button>
        </div>
      </template>
    </VDataTable>

    <VirtualEventFeed />

    <MemberInspectDrawer
      v-model:open="drawerOpen"
      :user="inspectedUser"
      @set-status="setInspectedStatus"
      @copy-email="copyEmail"
    />
  </div>
</template>
