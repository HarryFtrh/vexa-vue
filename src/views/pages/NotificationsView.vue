<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_NOTIFICATIONS } from '@vexa/mock-data';
import { VBadge, VButton, VCard, VEmptyState, VPageHeader, VSearchInput, VTabs } from '@/components/ui';
import { dialog } from '@/composables/useDialog';
import { toast } from '@/composables/useToast';
import { Bell, Check, CheckCheck, Trash2 } from '@lucide/vue';

interface InboxNotification {
  id: string;
  initials: string;
  title: string;
  subtitle: string;
  time: string;
  color: string;
  category: 'security' | 'billing' | 'system';
  read: boolean;
}

const items = ref<InboxNotification[]>([
  ...INITIAL_NOTIFICATIONS.map((n, idx) => ({
    ...n,
    category: (idx % 3 === 0 ? 'billing' : idx % 3 === 1 ? 'security' : 'system') as
      'security' | 'billing' | 'system'
  })),
  {
    id: 'n-extra-1',
    initials: 'SEC',
    title: 'New SSH & API key rotated',
    subtitle: 'Production ERP Sync key scopes verified by Admin.',
    time: '3h ago',
    color: 'warning',
    category: 'security',
    read: false
  },
  {
    id: 'n-extra-2',
    initials: 'BIL',
    title: 'Invoice #INV-2026-1101 settled',
    subtitle: 'Auto-debit Visa •••• 4242 succeeded for $299.00.',
    time: 'Yesterday',
    color: 'success',
    category: 'billing',
    read: true
  }
]);

const activeTab = ref('all');
const query = ref('');

const unreadCount = computed(() => items.value.filter((i) => !i.read).length);

const tabs = computed(() => [
  { value: 'all', label: 'All', badge: items.value.length },
  { value: 'unread', label: 'Unread', badge: unreadCount.value },
  { value: 'security', label: 'Security' },
  { value: 'billing', label: 'Billing' }
]);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return items.value.filter((item) => {
    const matchTab =
      activeTab.value === 'all' ||
      (activeTab.value === 'unread' ? !item.read : item.category === activeTab.value);
    const matchQuery = !q || item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
    return matchTab && matchQuery;
  });
});

const markAllRead = () => {
  items.value.forEach((i) => (i.read = true));
  toast.success('All notifications marked as read');
};

const clearRead = async () => {
  const readCount = items.value.filter((i) => i.read).length;
  if (readCount === 0) {
    toast.info('No read notifications to archive');
    return;
  }
  const ok = await dialog.confirm({
    title: `Archive ${readCount} read notifications?`,
    description: 'Archived alerts will be cleared from your inbox view.',
    tone: 'warning',
    confirmText: 'Archive Read'
  });
  if (!ok) return;
  items.value = items.value.filter((i) => !i.read);
  toast.success(`Archived ${readCount} notifications`);
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Notification Center"
      subtitle="Centralized activity inbox for security events, billing receipts, and workspace updates"
      :badge="`${unreadCount} Unread`"
    >
      <template #actions>
        <VButton variant="secondary" size="sm" @click="markAllRead">
          <CheckCheck :size="14" /> Mark All Read
        </VButton>
        <VButton variant="ghost" size="sm" @click="clearRead"> <Trash2 :size="14" /> Clear Read </VButton>
      </template>
    </VPageHeader>

    <VCard padding="none">
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b p-4"
        style="border-color: var(--border-color)"
      >
        <VTabs v-model="activeTab" :items="tabs" />
        <div class="w-full sm:w-64">
          <VSearchInput v-model="query" placeholder="Filter alerts..." />
        </div>
      </div>

      <div v-if="filtered.length === 0" class="p-8">
        <VEmptyState title="You're all caught up" description="No notifications match the active filter." />
      </div>

      <div v-else class="divide-y" style="border-color: var(--border-color)">
        <div
          v-for="item in filtered"
          :key="item.id"
          class="flex items-start justify-between gap-4 px-5 py-4 transition"
          :style="{ backgroundColor: item.read ? 'transparent' : 'var(--bg-subtle)' }"
        >
          <div class="flex min-w-0 items-start gap-3.5">
            <div
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold"
              :style="{ backgroundColor: `var(--${item.color}-soft)`, color: `var(--${item.color})` }"
            >
              {{ item.initials }}
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-semibold" style="color: var(--text-primary)">
                  {{ item.title }}
                </span>
                <VBadge variant="neutral">{{ item.category }}</VBadge>
                <span
                  v-if="!item.read"
                  class="h-2 w-2 rounded-full"
                  style="background-color: var(--primary)"
                />
              </div>
              <p class="mt-0.5 text-xs" style="color: var(--text-secondary)">{{ item.subtitle }}</p>
              <p
                class="mt-1 flex items-center gap-1.5 font-mono text-[11px]"
                style="color: var(--text-muted)"
              >
                <Bell :size="11" /> {{ item.time }}
              </p>
            </div>
          </div>

          <VButton v-if="!item.read" variant="ghost" size="xs" @click="item.read = true">
            <Check :size="13" /> Read
          </VButton>
        </div>
      </div>
    </VCard>
  </div>
</template>
