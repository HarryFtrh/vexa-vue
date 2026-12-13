<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_EMAILS, type EmailItem } from '@/data';
import { dialog } from '@/composables/useDialog';
import { validateComposeEmail } from '@/utils/validation';
import { VAvatar, VButton, VEmptyState, VInput, VModal, VRichEditor, VSearchInput } from '@/components/ui';
import { Inbox, Send, FileEdit, Star, Trash2, ArrowLeft, Plus } from '@lucide/vue';

const emails = ref<EmailItem[]>(INITIAL_EMAILS.map((e) => ({ ...e })));
const folder = ref<'inbox' | 'sent' | 'draft' | 'starred'>('inbox');
const search = ref('');
const selected = ref<EmailItem | null>(null);
const composeOpen = ref(false);
const compose = ref({ to: '', subject: '', body: '' });
const composeErrors = ref<Record<string, string[]>>({});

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
  const res = validateComposeEmail(compose.value);
  if (!res.ok) {
    composeErrors.value = res.errors;
    return;
  }
  composeErrors.value = {};
  emails.value.unshift({
    id: `e-${Date.now()}`,
    from: `To: ${res.data.to}`,
    email: res.data.to,
    initials: 'ME',
    avatarBg: 'var(--primary)',
    subject: res.data.subject,
    preview: res.data.body.slice(0, 80),
    body: res.data.body,
    folder: 'sent',
    labels: ['Company'],
    starred: false,
    read: true,
    time: 'Just now'
  });
  compose.value = { to: '', subject: '', body: '' };
  composeOpen.value = false;
  folder.value = 'sent';
  dialog.alert({
    title: 'Email Sent',
    description: `Message sent to ${res.data.to}.`,
    tone: 'success',
    timer: 1800
  });
};

const deleteEmail = async (id: string) => {
  const target = emails.value.find((e) => e.id === id);
  if (!target) return;
  const ok = await dialog.confirm({
    title: 'Delete Email?',
    description: `Move "${target.subject}" to trash?`,
    tone: 'danger',
    confirmText: 'Delete'
  });
  if (!ok) return;
  emails.value = emails.value.filter((e) => e.id !== id);
  if (selected.value?.id === id) selected.value = null;
  dialog.alert({
    title: 'Email Deleted',
    description: `"${target.subject}" has been moved to trash.`,
    tone: 'success',
    timer: 1800
  });
};
</script>

<template>
  <div class="vexa-page-enter vexa-card grid min-h-[540px] grid-cols-1 overflow-hidden md:grid-cols-12">
    <!-- Folders -->
    <div class="border-border space-y-4 border-b p-4 md:col-span-3 md:border-r md:border-b-0">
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
          :class="folder === f.id ? 'bg-primary-soft text-primary' : 'text-secondary'"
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
        <div class="border-border flex flex-wrap items-center justify-between gap-2 border-b pb-4">
          <VButton variant="ghost" size="sm" @click="selected = null">
            <ArrowLeft :size="14" /> Back
          </VButton>
          <VButton variant="danger" size="xs" @click="deleteEmail(selected.id)">
            <Trash2 :size="13" /> Delete
          </VButton>
        </div>
        <div>
          <h3 class="text-lg font-semibold tracking-tight">{{ selected.subject }}</h3>
          <p class="text-secondary mt-1 text-xs">
            From {{ selected.from }} ({{ selected.email }}) · {{ selected.time }}
          </p>
        </div>
        <div class="text-foreground text-sm leading-relaxed whitespace-pre-line">
          {{ selected.body }}
        </div>
      </div>

      <template v-else>
        <div class="border-border border-b p-4">
          <div class="max-w-md">
            <VSearchInput v-model="search" placeholder="Search mail..." />
          </div>
        </div>
        <div class="border-border flex-1 divide-y">
          <div
            v-for="e in filtered"
            :key="e.id"
            class="vexa-table-row flex cursor-pointer items-center gap-3 px-4 py-3.5"
            :class="e.read ? 'bg-transparent' : 'bg-subtle'"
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
                <span class="text-muted shrink-0 text-xs">{{ e.time }}</span>
              </div>
              <p class="truncate text-xs font-medium">{{ e.subject }}</p>
              <p class="text-secondary truncate text-xs">{{ e.preview }}</p>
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
      <form class="space-y-3" novalidate @submit.prevent="sendEmail">
        <VInput
          v-model="compose.to"
          label="To"
          type="email"
          placeholder="email@domain.com"
          :error="composeErrors.to"
          @update:model-value="delete composeErrors.to"
        />
        <VInput
          v-model="compose.subject"
          label="Subject"
          placeholder="Subject"
          :error="composeErrors.subject"
          @update:model-value="delete composeErrors.subject"
        />
        <div>
          <VRichEditor
            v-model="compose.body"
            label="Message (Markdown)"
            :rows="5"
            placeholder="Write your message with **bold**, _italic_, or `code`..."
            @update:model-value="delete composeErrors.body"
          />
          <p v-if="composeErrors.body?.[0]" class="text-danger mt-1 text-[11px] font-medium">
            {{ composeErrors.body[0] }}
          </p>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <VButton variant="secondary" @click="composeOpen = false">Cancel</VButton>
          <VButton type="submit" variant="primary">Send Mail</VButton>
        </div>
      </form>
    </VModal>
  </div>
</template>
