<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_CHATS, type ChatContact } from '@/data';
import { VAvatar, VBadge, VButton, VDescriptionList, VSearchInput } from '@/components/ui';
import { toast } from '@/composables/useToast';
import { Info, Phone, Send, Video } from '@lucide/vue';

const contacts = ref<ChatContact[]>(
  INITIAL_CHATS.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m })) }))
);
const activeId = ref(contacts.value[0].id);
const search = ref('');
const draft = ref('');
const showInfo = ref(true);

const quickReplies = ['Looks good to ship!', 'Checking staging logs now', 'Can we sync in 10 mins?'];

const filteredContacts = computed(() =>
  contacts.value.filter((c) => c.name.toLowerCase().includes(search.value.toLowerCase()))
);

const activeChat = computed(() => contacts.value.find((c) => c.id === activeId.value) ?? contacts.value[0]);

const selectContact = (c: ChatContact) => {
  activeId.value = c.id;
  c.unread = 0;
};

const sendMessage = (override?: string) => {
  const text = (override ?? draft.value).trim();
  if (!text) return;
  activeChat.value.messages.push({
    id: `m-${Date.now()}`,
    sender: 'me',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  if (!override) draft.value = '';
};

const statusColor = (status: ChatContact['status']) => {
  if (status === 'online') return 'var(--success)';
  if (status === 'busy') return 'var(--danger)';
  if (status === 'away') return 'var(--warning)';
  return 'var(--text-muted)';
};
</script>

<template>
  <div
    class="vexa-page-enter vexa-card grid grid-cols-1 overflow-hidden lg:h-[calc(100vh-160px)] lg:min-h-[540px] lg:grid-cols-12"
  >
    <!-- Contacts Sidebar -->
    <div
      class="flex max-h-[240px] flex-col border-b lg:col-span-3 lg:max-h-none lg:border-r lg:border-b-0"
      style="border-color: var(--border-color)"
    >
      <div class="border-b p-3.5" style="border-color: var(--border-color)">
        <VSearchInput v-model="search" placeholder="Search conversations..." />
      </div>
      <div class="flex-1 space-y-1 overflow-y-auto p-2">
        <button
          v-for="c in filteredContacts"
          :key="c.id"
          type="button"
          class="vexa-btn-press flex w-full cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left"
          :style="
            c.id === activeChat.id
              ? {
                  backgroundColor: 'var(--primary-soft)',
                  borderColor: 'color-mix(in srgb, var(--primary) 30%, transparent)',
                  color: 'var(--text-primary)'
                }
              : { borderColor: 'transparent', color: 'var(--text-primary)' }
          "
          @click="selectContact(c)"
        >
          <div class="relative shrink-0">
            <VAvatar :initials="c.initials" :color="c.avatarBg" size="md" />
            <span
              class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2"
              :style="{ backgroundColor: statusColor(c.status), borderColor: 'var(--bg-card)' }"
            />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <p class="truncate text-xs font-semibold">{{ c.name }}</p>
              <span class="font-mono-num shrink-0 text-[10px]" style="color: var(--text-muted)">
                {{ c.lastTime }}
              </span>
            </div>
            <p class="mt-0.5 truncate text-[11px]" style="color: var(--text-muted)">
              {{ c.messages[c.messages.length - 1]?.text }}
            </p>
          </div>
          <VBadge v-if="c.unread > 0" variant="primary" solid>{{ c.unread }}</VBadge>
        </button>
      </div>
    </div>

    <!-- Active Chat Thread -->
    <div class="flex min-h-[420px] flex-col lg:min-h-0" :class="showInfo ? 'lg:col-span-6' : 'lg:col-span-9'">
      <div
        class="flex items-center justify-between border-b px-5 py-3"
        style="border-color: var(--border-color)"
      >
        <div class="flex items-center gap-3">
          <VAvatar :initials="activeChat.initials" :color="activeChat.avatarBg" size="sm" />
          <div>
            <p class="text-xs font-semibold">{{ activeChat.name }}</p>
            <p class="text-[11px] capitalize" style="color: var(--text-muted)">
              {{ activeChat.role }} · {{ activeChat.status }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          <VButton
            variant="ghost"
            size="xs"
            @click="
              toast.info(`Calling ${activeChat.name}...`, { description: 'WebRTC voice channel ready.' })
            "
          >
            <Phone :size="14" />
          </VButton>
          <VButton
            variant="ghost"
            size="xs"
            @click="toast.info(`Starting video huddle with ${activeChat.name}...`)"
          >
            <Video :size="14" />
          </VButton>
          <VButton :variant="showInfo ? 'secondary' : 'ghost'" size="xs" @click="showInfo = !showInfo">
            <Info :size="14" />
          </VButton>
        </div>
      </div>

      <div
        class="flex-1 space-y-3 overflow-y-auto p-5"
        style="background-color: color-mix(in srgb, var(--bg-subtle) 55%, var(--bg-card))"
      >
        <div
          v-for="m in activeChat.messages"
          :key="m.id"
          class="flex"
          :class="m.sender === 'me' ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-[76%] rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
            :style="
              m.sender === 'me'
                ? {
                    backgroundColor: 'var(--primary)',
                    borderColor: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                    boxShadow: 'var(--shadow-primary)'
                  }
                : {
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    boxShadow: 'var(--shadow-xs)'
                  }
            "
          >
            <p>{{ m.text }}</p>
            <p class="font-mono-num mt-1 text-right text-[10px] opacity-70">{{ m.time }}</p>
          </div>
        </div>
      </div>

      <!-- Quick Replies + Composer -->
      <div class="space-y-2 border-t p-3.5" style="border-color: var(--border-color)">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="qr in quickReplies"
            :key="qr"
            type="button"
            class="vexa-btn-press vexa-table-row cursor-pointer rounded-full border px-2.5 py-1 text-[11px]"
            style="border-color: var(--border-color); color: var(--text-secondary)"
            @click="sendMessage(qr)"
          >
            {{ qr }}
          </button>
        </div>
        <form class="flex items-center gap-2" @submit.prevent="sendMessage()">
          <input
            v-model="draft"
            placeholder="Write a message..."
            class="vexa-input flex-1 px-3.5 py-2 text-xs"
          />
          <VButton type="submit" variant="primary" size="md"> <Send :size="13" /> Send </VButton>
        </form>
      </div>
    </div>

    <!-- Contact Info Right Panel -->
    <div
      v-if="showInfo"
      class="hidden flex-col gap-4 border-l p-4 lg:col-span-3 lg:flex"
      style="border-color: var(--border-color)"
    >
      <div
        class="flex flex-col items-center border-b pb-4 text-center"
        style="border-color: var(--border-color)"
      >
        <VAvatar :initials="activeChat.initials" :color="activeChat.avatarBg" size="lg" />
        <p class="mt-2.5 text-sm font-semibold">{{ activeChat.name }}</p>
        <p class="text-xs" style="color: var(--text-muted)">{{ activeChat.role }}</p>
        <div class="mt-2">
          <VBadge :variant="activeChat.status === 'online' ? 'success' : 'neutral'">
            {{ activeChat.status }}
          </VBadge>
        </div>
      </div>

      <VDescriptionList
        :columns="1"
        :items="[
          { label: 'Channel', value: 'Direct · Encrypted' },
          { label: 'Last Active', value: activeChat.lastTime, mono: true },
          { label: 'Messages', value: activeChat.messages.length, mono: true }
        ]"
      />
    </div>
  </div>
</template>
