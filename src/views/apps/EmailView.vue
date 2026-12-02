<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_EMAILS, type EmailItem } from '@/data';
import { VAvatar, VButton, VEmptyState, VInput, VModal, VRichEditor, VSearchInput } from '@/components/ui';
import { Inbox, Send, FileEdit, Star, Trash2, ArrowLeft, Plus } from '@lucide/vue';

const emails = ref<EmailItem[]>(INITIAL_EMAILS.map((e) => ({ ...e })));
const folder = ref<'inbox' | 'sent' | 'draft' | 'starred'>('inbox');
const search = ref('');
const selected = ref<EmailItem | null>(null);
const composeOpen = ref(false);
const compose = ref({ to: '', subject: '', body: '' });

const filtered = computed(() =>
  emails.value.filter((e) => {
    const matchFolder = folder.value === 'starred' ? e.starred : e.folder === folder.value;
    const q = search.value.toLowerCase();
    const matchQ = !q || e.subject.toLowerCase().includes(q) || e.from.toLowerCase().includes(q);
    return matchFolder && matchQ;
  })
);

const openEmail = (e: EmailItem) => {
  e.read = true;
  selected.value = e;
};

const sendEmail = () => {
  if (!compose.value.to.trim() || !compose.value.subject.trim()) return;
  emails.value.unshift({
    id: `e-${Date.now()}`,
    from: `To: ${compose.value.to}`,
    email: compose.value.to,
    initials: 'ME',
    avatarBg: 'var(--primary)',
    subject: compose.value.subject,
    preview: compose.value.body.slice(0, 80),
    body: compose.value.body,
    folder: 'sent',
    labels: ['Company'],
    starred: false,
    read: true,
    time: 'Just now'
  });
  compose.value = { to: '', subject: '', body: '' };
  composeOpen.value = false;
  folder.value = 'sent';
};

const deleteEmail = (id: string) => {
  emails.value = emails.value.filter((e) => e.id !== id);
  if (selected.value?.id === id) selected.value = null;
};
</script>

<template>
  <div
    class="vexa-page-enter vexa-card grid grid-cols-1 overflow-hidden md:grid-cols-12"
    style="min-height: 540px"
  >
    <!-- Folders -->
    <div
      class="space-y-4 border-b p-4 md:col-span-3 md:border-r md:border-b-0"
      style="border-color: var(--border-color)"
    >
      <VButton variant="primary" size="md" block @click="composeOpen = true">
        <Plus :size="15" /> Compose
      </VButton>
      <div class="space-y-1 text-xs">
        <button
          v-for="f in [
            { id: 'inbox', label: 'Inbox', icon: Inbox },
            { id: 'sent', label: 'Sent', icon: Send },
            { id: 'draft', label: 'Drafts', icon: FileEdit },
            { id: 'starred', label: 'Starred', icon: Star }
          ]"
          :key="f.id"
          type="button"
          class="vexa-btn-press flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 font-medium"
          :style="
            folder === f.id
              ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
              : { color: 'var(--text-secondary)' }
          "
          @click="
            folder = f.id as typeof folder;
            selected = null;
          "
        >
          <component :is="f.icon" :size="15" /> {{ f.label }}
        </button>
      </div>
    </div>

    <!-- Email List or Detail -->
    <div class="flex flex-col md:col-span-9">
      <div v-if="selected" class="space-y-5 p-4 sm:p-6">
        <div
          class="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
          style="border-color: var(--border-color)"
        >
          <VButton variant="ghost" size="sm" @click="selected = null">
            <ArrowLeft :size="14" /> Back
          </VButton>
          <VButton variant="danger" size="xs" @click="deleteEmail(selected.id)">
            <Trash2 :size="13" /> Delete
          </VButton>
        </div>
        <div>
          <h3 class="text-lg font-semibold tracking-tight">{{ selected.subject }}</h3>
          <p class="mt-1 text-xs" style="color: var(--text-secondary)">
            From {{ selected.from }} ({{ selected.email }}) · {{ selected.time }}
          </p>
        </div>
        <div class="text-sm leading-relaxed whitespace-pre-line" style="color: var(--text-primary)">
          {{ selected.body }}
        </div>
      </div>

      <template v-else>
        <div class="border-b p-4" style="border-color: var(--border-color)">
          <div class="max-w-md">
            <VSearchInput v-model="search" placeholder="Search mail..." />
          </div>
        </div>
        <div class="flex-1 divide-y" style="border-color: var(--border-color)">
          <div
            v-for="e in filtered"
            :key="e.id"
            class="vexa-table-row flex cursor-pointer items-center gap-3 px-4 py-3.5"
            :style="{ backgroundColor: e.read ? 'transparent' : 'var(--bg-subtle)' }"
            @click="openEmail(e)"
          >
            <button type="button" class="cursor-pointer" @click.stop="e.starred = !e.starred">
              <Star
                :size="15"
                :fill="e.starred ? 'var(--warning)' : 'none'"
                :color="e.starred ? 'var(--warning)' : 'var(--text-muted)'"
              />
            </button>
            <VAvatar :initials="e.initials" :color="e.avatarBg" size="sm" />
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm" :class="e.read ? 'font-medium' : 'font-bold'">{{ e.from }}</p>
                <span class="shrink-0 text-xs" style="color: var(--text-muted)">{{ e.time }}</span>
              </div>
              <p class="truncate text-xs font-medium">{{ e.subject }}</p>
              <p class="truncate text-xs" style="color: var(--text-secondary)">{{ e.preview }}</p>
            </div>
          </div>
          <VEmptyState
            v-if="filtered.length === 0"
            title="No emails in this folder"
            description="Try switching folders or clearing your search query."
          />
        </div>
      </template>
    </div>

    <VModal v-model:open="composeOpen" title="Compose Mail">
      <form class="space-y-3" @submit.prevent="sendEmail">
        <VInput v-model="compose.to" label="To" type="email" placeholder="email@domain.com" required />
        <VInput v-model="compose.subject" label="Subject" placeholder="Subject" required />
        <VRichEditor
          v-model="compose.body"
          label="Message (Markdown)"
          :rows="5"
          placeholder="Write your message with **bold**, _italic_, or `code`..."
        />
        <div class="flex justify-end gap-2 pt-2">
          <VButton variant="secondary" @click="composeOpen = false">Cancel</VButton>
          <VButton type="submit" variant="primary">Send Mail</VButton>
        </div>
      </form>
    </VModal>
  </div>
</template>
