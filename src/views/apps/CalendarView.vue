<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_CALENDAR_EVENTS, type CalendarEvent } from '@/data';
import {
  VBadge,
  VButton,
  VCheckbox,
  VDatePicker,
  VDescriptionList,
  VDrawer,
  VEmptyState,
  VInput,
  VModal,
  VPageHeader,
  VSegmented,
  VSelect
} from '@/components/ui';
import { toast } from '@/composables/useToast';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from '@lucide/vue';

const events = ref<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS.map((e) => ({ ...e })));
const categories = ['Business', 'Personal', 'Family', 'Holiday', 'ETC'] as const;
const activeCategories = ref<string[]>([...categories]);

const viewYear = ref(2026);
const viewMonth = ref(10); // 0-indexed (10 = November 2026)
const viewMode = ref('Month');
const modalOpen = ref(false);
const detailOpen = ref(false);
const selectedEvent = ref<CalendarEvent | null>(null);

const form = ref({
  title: '',
  date: '2026-11-28',
  time: '09:00 AM',
  category: 'Business' as CalendarEvent['category'],
  location: 'Google Meet'
});

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthLabel = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })
);

const todayKey = '2026-11-29';

const formatKey = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const calendarCells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear.value, viewMonth.value, 0).getDate();
  const cells: Array<{ key: string; day: number; inMonth: boolean }> = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prevM = viewMonth.value === 0 ? 11 : viewMonth.value - 1;
    const prevY = viewMonth.value === 0 ? viewYear.value - 1 : viewYear.value;
    cells.push({ key: formatKey(prevY, prevM, d), day: d, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ key: formatKey(viewYear.value, viewMonth.value, d), day: d, inMonth: true });
  }
  while (cells.length < 42) {
    const d = cells.length - (firstDay + daysInMonth) + 1;
    const nextM = viewMonth.value === 11 ? 0 : viewMonth.value + 1;
    const nextY = viewMonth.value === 11 ? viewYear.value + 1 : viewYear.value;
    cells.push({ key: formatKey(nextY, nextM, d), day: d, inMonth: false });
  }
  return cells;
});

const prevMonth = () => {
  if (viewMonth.value === 0) {
    viewMonth.value = 11;
    viewYear.value--;
  } else viewMonth.value--;
};

const nextMonth = () => {
  if (viewMonth.value === 11) {
    viewMonth.value = 0;
    viewYear.value++;
  } else viewMonth.value++;
};

const jumpToday = () => {
  viewYear.value = 2026;
  viewMonth.value = 10;
};

const catVariant = (cat: CalendarEvent['category']) => {
  if (cat === 'Business') return 'primary';
  if (cat === 'Personal') return 'danger';
  if (cat === 'Family') return 'warning';
  if (cat === 'Holiday') return 'success';
  return 'info';
};

const catColor = (cat: CalendarEvent['category']) => `var(--${catVariant(cat)})`;

const visibleEvents = computed(() =>
  events.value
    .filter((e) => activeCategories.value.includes(e.category))
    .sort((a, b) => a.date.localeCompare(b.date))
);

const eventsOnKey = (key: string) => visibleEvents.value.filter((e) => e.date === key);

const toggleCat = (cat: string) => {
  if (activeCategories.value.includes(cat)) {
    activeCategories.value = activeCategories.value.filter((c) => c !== cat);
  } else {
    activeCategories.value = [...activeCategories.value, cat];
  }
};

const openCreateForDate = (dateKey: string) => {
  form.value = { title: '', date: dateKey, time: '10:00 AM', category: 'Business', location: 'Google Meet' };
  modalOpen.value = true;
};

const openEventDetail = (ev: CalendarEvent) => {
  selectedEvent.value = ev;
  detailOpen.value = true;
};

const addEvent = () => {
  if (!form.value.title.trim()) {
    toast.warning('Event title is required');
    return;
  }
  events.value.push({
    id: `ev-${Date.now()}`,
    title: form.value.title.trim(),
    date: form.value.date,
    time: form.value.time,
    category: form.value.category,
    location: form.value.location
  });
  toast.success('Event scheduled', { description: `${form.value.title} · ${form.value.date}` });
  modalOpen.value = false;
};

const deleteEvent = (id: string) => {
  const removed = events.value.find((e) => e.id === id);
  events.value = events.value.filter((e) => e.id !== id);
  if (selectedEvent.value?.id === id) {
    detailOpen.value = false;
    selectedEvent.value = null;
  }
  if (removed) {
    toast.show('Event deleted', {
      description: removed.title,
      action: { label: 'Undo', onClick: () => events.value.push(removed) }
    });
  }
};
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="Schedule & Calendar"
      subtitle="Interactive monthly grid & agenda — click any date to create or click an event to inspect"
    >
      <template #actions>
        <VSegmented v-model="viewMode" :options="['Month', 'Agenda']" />
        <VButton variant="primary" size="sm" @click="openCreateForDate(todayKey)">
          <Plus :size="14" /> Add Event
        </VButton>
      </template>
    </VPageHeader>

    <div class="vexa-card grid grid-cols-1 overflow-hidden lg:grid-cols-12">
      <!-- Left Filter Sidebar -->
      <div
        class="space-y-6 border-b p-5 lg:col-span-3 lg:border-r lg:border-b-0"
        style="border-color: var(--border-color)"
      >
        <div>
          <p class="mb-3 text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
            Event Calendars
          </p>
          <div class="space-y-2.5">
            <div v-for="cat in categories" :key="cat" class="flex items-center justify-between">
              <VCheckbox
                :model-value="activeCategories.includes(cat)"
                :label="cat"
                @update:model-value="toggleCat(cat)"
              />
              <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: catColor(cat) }" />
            </div>
          </div>
        </div>

        <div class="border-t pt-4" style="border-color: var(--border-color)">
          <p
            class="mb-2.5 text-[11px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            Upcoming ({{ visibleEvents.length }})
          </p>
          <div class="space-y-2">
            <button
              v-for="ev in visibleEvents.slice(0, 6)"
              :key="ev.id"
              type="button"
              class="vexa-table-row flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border p-2.5 text-left text-xs"
              style="border-color: var(--border-color); background: var(--bg-subtle)"
              @click="openEventDetail(ev)"
            >
              <div class="min-w-0">
                <p class="truncate font-semibold">{{ ev.title }}</p>
                <p class="font-mono-num text-[11px]" style="color: var(--text-muted)">
                  {{ ev.date }} · {{ ev.time }}
                </p>
              </div>
              <span
                class="h-2 w-2 shrink-0 rounded-full"
                :style="{ backgroundColor: catColor(ev.category) }"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- Main Calendar Grid or Agenda -->
      <div class="flex flex-col lg:col-span-9">
        <div
          class="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          style="border-color: var(--border-color)"
        >
          <div class="flex items-center gap-2">
            <VButton variant="secondary" size="xs" aria-label="Previous month" @click="prevMonth">
              <ChevronLeft :size="14" />
            </VButton>
            <VButton variant="secondary" size="xs" aria-label="Next month" @click="nextMonth">
              <ChevronRight :size="14" />
            </VButton>
            <VButton variant="ghost" size="xs" @click="jumpToday">Today</VButton>
            <h2 class="ml-2 text-sm font-bold tracking-tight">{{ monthLabel }}</h2>
          </div>
          <span class="text-[11px]" style="color: var(--text-muted)">Click any cell to schedule</span>
        </div>

        <template v-if="viewMode === 'Month'">
          <div class="overflow-x-auto">
            <div class="min-w-[560px]">
              <div
                class="grid grid-cols-7 border-b text-center text-[11px] font-semibold tracking-wider uppercase"
                style="
                  border-color: var(--border-color);
                  background: var(--bg-subtle);
                  color: var(--text-muted);
                "
              >
                <div v-for="wd in weekdays" :key="wd" class="py-2">{{ wd }}</div>
              </div>

              <div class="grid flex-1 grid-cols-7">
                <div
                  v-for="cell in calendarCells"
                  :key="cell.key"
                  class="min-h-[92px] cursor-pointer border-r border-b p-1.5 transition hover:bg-[var(--bg-hover)]"
                  style="border-color: var(--border-color)"
                  :style="{ opacity: cell.inMonth ? 1 : 0.45 }"
                  @click="openCreateForDate(cell.key)"
                >
                  <div class="mb-1 flex items-center justify-between">
                    <span
                      class="font-mono-num flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold"
                      :style="
                        cell.key === todayKey
                          ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }
                          : { color: 'var(--text-secondary)' }
                      "
                    >
                      {{ cell.day }}
                    </span>
                  </div>
                  <div class="space-y-1">
                    <button
                      v-for="ev in eventsOnKey(cell.key)"
                      :key="ev.id"
                      type="button"
                      class="block w-full cursor-pointer truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold text-white transition hover:opacity-90"
                      :style="{ backgroundColor: catColor(ev.category) }"
                      @click.stop="openEventDetail(ev)"
                    >
                      {{ ev.title }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <div v-else class="divide-y p-4" style="border-color: var(--border-color)">
          <VEmptyState
            v-if="visibleEvents.length === 0"
            title="No scheduled events"
            description="Enable a calendar filter or click Add Event to schedule a new session."
          />
          <div
            v-for="ev in visibleEvents"
            :key="ev.id"
            class="vexa-table-row flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3"
            @click="openEventDetail(ev)"
          >
            <div class="flex items-center gap-3">
              <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: catColor(ev.category) }" />
              <div>
                <p class="text-xs font-semibold">{{ ev.title }}</p>
                <p class="font-mono-num text-[11px]" style="color: var(--text-muted)">
                  {{ ev.date }} · {{ ev.time }} {{ ev.location ? `· ${ev.location}` : '' }}
                </p>
              </div>
            </div>
            <VBadge :variant="catVariant(ev.category)">{{ ev.category }}</VBadge>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Event Modal -->
    <VModal
      v-model:open="modalOpen"
      title="Schedule New Event"
      description="Add an event to your workspace calendar"
    >
      <form class="space-y-3.5" @submit.prevent="addEvent">
        <VInput v-model="form.title" label="Event Title" placeholder="Sprint Review" required />
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-xs font-semibold">Date</label>
            <VDatePicker v-model="form.date" mode="single" />
          </div>
          <VInput v-model="form.time" label="Time" placeholder="10:00 AM" />
        </div>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <VSelect v-model="form.category" label="Category" :options="[...categories]" />
          <VInput v-model="form.location" label="Location" placeholder="Google Meet / Room A" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <VButton variant="secondary" @click="modalOpen = false">Cancel</VButton>
          <VButton type="submit" variant="primary">Save Event</VButton>
        </div>
      </form>
    </VModal>

    <!-- Event Detail Drawer -->
    <VDrawer
      v-model:open="detailOpen"
      :title="selectedEvent?.title ?? 'Event Details'"
      description="Inspect schedule metadata or remove this event"
      size="sm"
    >
      <div v-if="selectedEvent" class="space-y-4">
        <VBadge :variant="catVariant(selectedEvent.category)">{{ selectedEvent.category }}</VBadge>
        <VDescriptionList
          :columns="1"
          :items="[
            { label: 'Date', value: selectedEvent.date, mono: true },
            { label: 'Time', value: selectedEvent.time, mono: true },
            { label: 'Location', value: selectedEvent.location || 'Workspace Virtual Room' }
          ]"
        />
        <p
          v-if="selectedEvent.description"
          class="text-xs leading-relaxed"
          style="color: var(--text-secondary)"
        >
          {{ selectedEvent.description }}
        </p>
      </div>
      <template #footer>
        <VButton v-if="selectedEvent" variant="danger" size="sm" @click="deleteEvent(selectedEvent.id)">
          <Trash2 :size="13" /> Delete Event
        </VButton>
        <VButton variant="secondary" size="sm" @click="detailOpen = false">Close</VButton>
      </template>
    </VDrawer>
  </div>
</template>
