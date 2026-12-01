<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, Download, ImageOff, Maximize2, X, ZoomIn, ZoomOut } from '@lucide/vue';

interface VGalleryItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  category?: string;
  dimensions?: string;
}

const props = withDefaults(
  defineProps<{
    items: VGalleryItem[];
    columns?: 2 | 3 | 4;
    aspect?: 'square' | 'video' | 'photo';
  }>(),
  { columns: 3, aspect: 'photo' }
);

const activeIndex = ref<number | null>(null);
const zoomed = ref(false);
const loadedMap = ref<Record<string, boolean>>({});
const failedMap = ref<Record<string, boolean>>({});

const activeItem = computed(() =>
  activeIndex.value !== null ? (props.items[activeIndex.value] ?? null) : null
);

const gridClass = computed(() => {
  if (props.columns === 2) return 'grid-cols-1 sm:grid-cols-2';
  if (props.columns === 4) return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
});

const aspectClass = computed(() => {
  if (props.aspect === 'square') return 'aspect-square';
  if (props.aspect === 'video') return 'aspect-video';
  return 'aspect-[4/3]';
});

const openAt = (idx: number) => {
  activeIndex.value = idx;
  zoomed.value = false;
};

const close = () => {
  activeIndex.value = null;
  zoomed.value = false;
};

const prev = () => {
  if (activeIndex.value === null || props.items.length === 0) return;
  activeIndex.value = (activeIndex.value - 1 + props.items.length) % props.items.length;
  zoomed.value = false;
};

const next = () => {
  if (activeIndex.value === null || props.items.length === 0) return;
  activeIndex.value = (activeIndex.value + 1) % props.items.length;
  zoomed.value = false;
};

const onKeydown = (e: KeyboardEvent) => {
  if (activeIndex.value === null) return;
  if (e.key === 'Escape') close();
  else if (e.key === 'ArrowLeft') prev();
  else if (e.key === 'ArrowRight') next();
};

watch(activeIndex, (val) => {
  if (val !== null) window.addEventListener('keydown', onKeydown);
  else window.removeEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div>
    <!-- Responsive Image Grid -->
    <div class="grid gap-3" :class="gridClass">
      <button
        v-for="(item, idx) in items"
        :key="item.id"
        type="button"
        class="group relative overflow-hidden rounded-xl border text-left transition focus:outline-none"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        @click="openAt(idx)"
      >
        <div class="relative w-full overflow-hidden" :class="aspectClass">
          <div v-if="!loadedMap[item.id] && !failedMap[item.id]" class="vexa-skeleton absolute inset-0" />
          <div
            v-if="failedMap[item.id]"
            class="flex h-full w-full flex-col items-center justify-center gap-1.5 text-xs"
            style="color: var(--text-muted)"
          >
            <ImageOff :size="20" />
            <span>Image unavailable</span>
          </div>
          <img
            v-else
            :src="item.src"
            :alt="item.alt"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            @load="loadedMap[item.id] = true"
            @error="failedMap[item.id] = true"
          />

          <!-- Clean Hover Overlay -->
          <div
            class="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <div class="min-w-0 pr-2 text-white">
              <p v-if="item.title" class="truncate text-xs font-semibold">{{ item.title }}</p>
              <p v-if="item.category" class="truncate text-[10.5px] text-white/75">{{ item.category }}</p>
            </div>
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/50 text-white backdrop-blur-sm"
            >
              <Maximize2 :size="13" />
            </span>
          </div>
        </div>
      </button>
    </div>

    <!-- Fullscreen Lightbox Modal -->
    <Teleport to="body">
      <div
        v-if="activeItem && activeIndex !== null"
        role="dialog"
        aria-modal="true"
        :aria-label="activeItem.title ?? activeItem.alt"
        class="vexa-backdrop-in fixed inset-0 z-[110] flex flex-col bg-black/85 backdrop-blur-sm"
        @click.self="close"
      >
        <!-- Top Bar -->
        <div class="flex items-center justify-between px-4 py-3 text-white sm:px-6">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ activeItem.title ?? activeItem.alt }}</p>
            <p class="font-mono-num text-[11px] text-white/60">
              {{ activeIndex + 1 }} / {{ items.length }}
              <template v-if="activeItem.dimensions"> · {{ activeItem.dimensions }}</template>
            </p>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :title="zoomed ? 'Reset zoom' : 'Zoom in'"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
              @click="zoomed = !zoomed"
            >
              <ZoomOut v-if="zoomed" :size="15" />
              <ZoomIn v-else :size="15" />
            </button>
            <a
              :href="activeItem.src"
              :download="`${activeItem.id}.png`"
              target="_blank"
              rel="noopener noreferrer"
              title="Open / Download"
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
            >
              <Download :size="15" />
            </a>
            <button
              type="button"
              aria-label="Close lightbox"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
              @click="close"
            >
              <X :size="16" />
            </button>
          </div>
        </div>

        <!-- Center Stage -->
        <div
          class="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-14"
          @click.self="close"
        >
          <button
            v-if="items.length > 1"
            type="button"
            aria-label="Previous image"
            class="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:left-5"
            @click="prev"
          >
            <ChevronLeft :size="20" />
          </button>

          <img
            :src="activeItem.src"
            :alt="activeItem.alt"
            class="vexa-modal-in max-h-[72vh] max-w-full rounded-lg object-contain shadow-2xl transition-transform duration-200 select-none"
            :class="zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'"
            @click="zoomed = !zoomed"
          />

          <button
            v-if="items.length > 1"
            type="button"
            aria-label="Next image"
            class="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:right-5"
            @click="next"
          >
            <ChevronRight :size="20" />
          </button>
        </div>

        <!-- Caption & Thumbnail Strip -->
        <div class="flex flex-col items-center gap-2.5 px-4 py-3.5 text-center">
          <p v-if="activeItem.caption" class="max-w-xl text-xs text-white/75">
            {{ activeItem.caption }}
          </p>
          <div v-if="items.length > 1" class="flex max-w-full items-center gap-2 overflow-x-auto py-1">
            <button
              v-for="(thumb, idx) in items"
              :key="`thumb-${thumb.id}`"
              type="button"
              class="h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition"
              :style="{
                borderColor: idx === activeIndex ? 'var(--primary)' : 'transparent',
                opacity: idx === activeIndex ? 1 : 0.55
              }"
              @click="openAt(idx)"
            >
              <img :src="thumb.src" :alt="thumb.alt" class="h-full w-full object-cover" />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
