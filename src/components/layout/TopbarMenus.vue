<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { INITIAL_NOTIFICATIONS, type NotificationItem } from '@/data';
import { vexaClient } from '@/sdk/instance';
import { useTenant } from '@/composables/useTenant';
import { toast } from '@/composables/useToast';
import { Bell, CreditCard, LogOut, Palette, Settings, User } from '@lucide/vue';

const { tenant } = useTenant();

const emit = defineEmits<{
  navigate: [to: string];
}>();

const notifOpen = ref(false);
const profileOpen = ref(false);
const notifications = ref<NotificationItem[]>(INITIAL_NOTIFICATIONS.map((n) => ({ ...n })));

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length);

const markAllRead = () => {
  notifications.value.forEach((n) => (n.read = true));
};

const go = (to: string) => {
  notifOpen.value = false;
  profileOpen.value = false;
  emit('navigate', to);
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    notifOpen.value = false;
    profileOpen.value = false;
  }
};

let stopNotifications: (() => void) | null = null;
const connectNotifications = () => {
  stopNotifications?.();
  stopNotifications = vexaClient.realtime.subscribeNotifications((payload) => {
    const p = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
    const title = String(p.title ?? 'Live Notification');
    const subtitle = String(p.subtitle ?? p.message ?? 'New event received from SSE stream.');
    const item: NotificationItem = {
      id: String(p.id ?? `sse-${Date.now()}`),
      title,
      subtitle,
      time: 'Just now',
      initials: String(p.initials ?? 'SY')
        .slice(0, 2)
        .toUpperCase(),
      color: (p.color as NotificationItem['color']) ?? 'primary',
      read: false
    };
    notifications.value = [item, ...notifications.value].slice(0, 20);
    toast.info(title, { description: subtitle });
  });
};

watch([() => tenant.tenantId, () => tenant.locationId], connectNotifications);

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  connectNotifications();
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  stopNotifications?.();
});
</script>

<template>
  <!-- Notifications -->
  <div class="relative">
    <button
      type="button"
      class="relative cursor-pointer rounded-md border p-1.5 transition hover:opacity-80"
      style="border-color: var(--border-color); color: var(--text-secondary)"
      aria-label="Notifications"
      @click="
        notifOpen = !notifOpen;
        profileOpen = false;
      "
    >
      <Bell :size="15" />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full"
        style="background-color: var(--primary)"
      />
    </button>

    <div v-if="notifOpen" class="fixed inset-0 z-40" @click="notifOpen = false" />
    <div
      v-if="notifOpen"
      class="vexa-dropdown-in absolute -right-10 z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-lg shadow-2xl sm:right-0"
      style="
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-dropdown);
      "
    >
      <div
        class="flex items-center justify-between border-b px-4 py-2.5"
        style="border-color: var(--border-color)"
      >
        <span class="text-xs font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
          Notifications
        </span>
        <button
          type="button"
          class="cursor-pointer text-xs font-medium"
          style="color: var(--primary)"
          @click="markAllRead"
        >
          Mark all read
        </button>
      </div>
      <div class="max-h-72 divide-y overflow-y-auto" style="border-color: var(--border-color)">
        <div
          v-for="n in notifications"
          :key="n.id"
          class="flex cursor-pointer items-start gap-3 px-4 py-3 text-xs"
          :style="{ backgroundColor: n.read ? 'transparent' : 'var(--bg-subtle)' }"
          @click="n.read = true"
        >
          <div
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold"
            :style="{ backgroundColor: `var(--${n.color}-soft)`, color: `var(--${n.color})` }"
          >
            {{ n.initials }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">{{ n.title }}</p>
            <p class="truncate" style="color: var(--text-secondary)">{{ n.subtitle }}</p>
            <p class="mt-0.5 text-[10px]" style="color: var(--text-muted)">{{ n.time }}</p>
          </div>
        </div>
      </div>
      <div class="border-t px-4 py-2 text-center" style="border-color: var(--border-color)">
        <button
          type="button"
          class="cursor-pointer text-xs font-medium hover:underline"
          style="color: var(--primary)"
          @click="go('/pages/notifications')"
        >
          View all notifications →
        </button>
      </div>
    </div>
  </div>

  <!-- Profile Menu -->
  <div class="relative">
    <button
      type="button"
      class="flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-xs font-medium transition"
      style="border-color: var(--border-color)"
      @click="
        profileOpen = !profileOpen;
        notifOpen = false;
      "
    >
      <span
        class="flex h-5 w-5 items-center justify-center rounded font-mono text-[10px] font-bold"
        style="background-color: var(--primary); color: var(--primary-foreground)"
      >
        HA
      </span>
      <span class="hidden md:inline">Harry</span>
    </button>

    <div v-if="profileOpen" class="fixed inset-0 z-40" @click="profileOpen = false" />
    <div
      v-if="profileOpen"
      class="vexa-dropdown-in absolute right-0 z-50 mt-2 w-52 rounded-lg p-1.5"
      style="
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-dropdown);
      "
    >
      <div class="mb-1 border-b px-2.5 py-2" style="border-color: var(--border-color)">
        <p class="text-xs font-semibold">Harry</p>
        <p class="text-[11px]" style="color: var(--text-muted)">harry@vexa.dev</p>
      </div>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        @click="go('/pages/profile')"
      >
        <User :size="14" /> Profile
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        @click="go('/pages/settings')"
      >
        <Settings :size="14" /> Settings
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        @click="go('/pages/settings?tab=appearance')"
      >
        <Palette :size="14" /> Appearance &amp; Theme
      </button>
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        @click="go('/pages/billing')"
      >
        <CreditCard :size="14" /> Billing &amp; Usage
      </button>
      <div class="my-1 border-t" style="border-color: var(--border-color)" />
      <button
        type="button"
        class="vexa-table-row flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium"
        style="color: var(--danger)"
        @click="go('/auth/login')"
      >
        <LogOut :size="14" /> Sign out
      </button>
    </div>
  </div>
</template>
