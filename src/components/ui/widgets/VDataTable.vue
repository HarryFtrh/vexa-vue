<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type SortingState
} from '@tanstack/vue-table';
import {
  AlignJustify,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  Check,
  Columns3,
  Download,
  FileSpreadsheet,
  List,
  Minus,
  Plus,
  RotateCcw,
  Rows3,
  Trash2,
  X
} from '@lucide/vue';
import { exportToCsv, exportToExcel } from '@/sdk/export';
import VSkeleton from '../primitives/VSkeleton.vue';
import VEmptyState from './VEmptyState.vue';
import VPopover from '../overlays/VPopover.vue';
import VCheckbox from '../primitives/VCheckbox.vue';
import VSearchInput from './VSearchInput.vue';
import VPagination from '../navigation/VPagination.vue';

interface VDataColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

type DensityMode = 'compact' | 'comfortable' | 'spacious';

const props = withDefaults(
  defineProps<{
    columns: VDataColumn[];
    rows: T[];
    rowKey?: string;
    loading?: boolean;
    compact?: boolean;
    columnToggle?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    densityToggle?: boolean;
    striped?: boolean;
    selectable?: boolean;
    selectedKeys?: string[];
    clickableRows?: boolean;
    pageSize?: number;
    serverSide?: boolean;
    totalRows?: number;
    storageKey?: string;
    savedViews?: boolean;
    exportable?: boolean;
    exportFilename?: string;
    title?: string;
    subtitle?: string;
    skeletonRows?: number;
    emptyTitle?: string;
    emptyDescription?: string;
  }>(),
  {
    rowKey: 'id',
    loading: false,
    compact: false,
    columnToggle: false,
    searchable: false,
    searchPlaceholder: 'Search records...',
    densityToggle: false,
    striped: false,
    selectable: false,
    selectedKeys: () => [],
    clickableRows: false,
    pageSize: 0,
    serverSide: false,
    totalRows: 0,
    storageKey: '',
    savedViews: false,
    exportable: false,
    exportFilename: 'table-export',
    title: '',
    subtitle: '',
    skeletonRows: 5,
    emptyTitle: 'No records found',
    emptyDescription: 'Try adjusting your search or filter criteria.'
  }
);

const emit = defineEmits<{
  'update:selectedKeys': [keys: string[]];
  rowClick: [row: T];
  queryChange: [
    payload: { page: number; pageSize: number; sortBy: string; sortDir: 'asc' | 'desc'; query: string }
  ];
}>();

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric }
});

const loadStoredVisibility = (): ColumnVisibilityState => {
  if (!props.storageKey || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(`vexa:table:${props.storageKey}`);
    return raw ? (JSON.parse(raw) as ColumnVisibilityState) : {};
  } catch {
    return {};
  }
};

const sorting = ref<SortingState>([]);
const columnVisibility = ref<ColumnVisibilityState>(loadStoredVisibility());
const query = ref('');
const density = ref<DensityMode>(props.compact ? 'compact' : 'comfortable');
const internalSelected = ref<string[]>([...props.selectedKeys]);
const page = ref(1);

watch(
  columnVisibility,
  (val) => {
    if (!props.storageKey || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(`vexa:table:${props.storageKey}`, JSON.stringify(val));
    } catch {
      /* ignore quota errors */
    }
  },
  { deep: true }
);

let queryTimer: ReturnType<typeof setTimeout> | null = null;
watch([page, sorting, query], () => {
  if (!props.serverSide) return;
  if (queryTimer) clearTimeout(queryTimer);
  queryTimer = setTimeout(() => {
    emit('queryChange', {
      page: page.value,
      pageSize: props.pageSize || 25,
      sortBy: sorting.value[0]?.id ?? '',
      sortDir: sorting.value[0]?.desc ? 'desc' : 'asc',
      query: query.value
    });
  }, 200);
});

onBeforeUnmount(() => {
  if (queryTimer) clearTimeout(queryTimer);
});

watch(
  () => props.compact,
  (val) => {
    density.value = val ? 'compact' : 'comfortable';
  }
);

watch(
  () => props.selectedKeys,
  (val) => {
    internalSelected.value = [...val];
  },
  { deep: true }
);

const buildColumnDefs = (cols: VDataColumn[]): ColumnDef<typeof features, T>[] =>
  cols.map((col) => ({
    id: col.key,
    accessorFn: (row) => row[col.key],
    header: col.label,
    enableSorting: Boolean(col.sortable),
    enableGlobalFilter: true
  }));

const tableData = shallowRef<readonly T[]>(props.rows);
const columnDefs = shallowRef<readonly ColumnDef<typeof features, T>[]>(buildColumnDefs(props.columns));
const tableState = shallowRef({
  sorting: sorting.value,
  globalFilter: query.value,
  columnVisibility: columnVisibility.value,
  pagination: {
    pageIndex: props.pageSize > 0 ? Math.max(0, page.value - 1) : 0,
    pageSize: props.pageSize > 0 ? props.pageSize : Math.max(props.rows.length, 1)
  }
});

watch(
  () => props.rows,
  (val) => {
    tableData.value = val;
  }
);

watch(
  () => props.columns,
  (cols) => {
    columnDefs.value = buildColumnDefs(cols);
  },
  { deep: true }
);

watch(
  [sorting, query, columnVisibility, page, () => props.pageSize, () => props.rows.length],
  () => {
    tableState.value = {
      sorting: sorting.value,
      globalFilter: query.value,
      columnVisibility: columnVisibility.value,
      pagination: {
        pageIndex: props.pageSize > 0 ? Math.max(0, page.value - 1) : 0,
        pageSize: props.pageSize > 0 ? props.pageSize : Math.max(props.rows.length, 1)
      }
    };
  },
  { flush: 'sync' }
);

const table = useTable<typeof features, T>({
  features,
  data: tableData,
  columns: columnDefs,
  getRowId: (row, idx) => String(row[props.rowKey] ?? idx),
  manualPagination: props.serverSide,
  manualSorting: props.serverSide,
  manualFiltering: props.serverSide,
  rowCount: props.serverSide ? props.totalRows : undefined,
  state: tableState,
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater;
  },
  onGlobalFilterChange: (updater) => {
    query.value = typeof updater === 'function' ? updater(query.value) : updater;
  },
  onColumnVisibilityChange: (updater) => {
    columnVisibility.value = typeof updater === 'function' ? updater(columnVisibility.value) : updater;
  },
  onPaginationChange: (updater) => {
    const prev = tableState.value.pagination;
    const next = typeof updater === 'function' ? updater(prev) : updater;
    page.value = next.pageIndex + 1;
  },
  globalFilterFn: 'includesString'
});

const colByKey = computed(() => new Map(props.columns.map((c) => [c.key, c])));

const visibleColumns = computed<VDataColumn[]>(() =>
  table
    .getVisibleLeafColumns()
    .map((c) => colByKey.value.get(c.id))
    .filter((c): c is VDataColumn => Boolean(c))
);

const hiddenCount = computed(() => props.columns.length - visibleColumns.value.length);

const isColumnVisible = (key: string) => columnVisibility.value[key] !== false;

const toggleColumn = (key: string, visible: boolean) => {
  if (!visible && visibleColumns.value.length <= 1) return;
  columnVisibility.value = { ...columnVisibility.value, [key]: visible };
};

const resetColumns = () => {
  columnVisibility.value = {};
};

const sortKey = computed(() => sorting.value[0]?.id ?? '');
const sortDir = computed<'asc' | 'desc'>(() => (sorting.value[0]?.desc ? 'desc' : 'asc'));

const toggleSort = (col: VDataColumn) => {
  if (!col.sortable) return;
  table.getColumn(col.key)?.toggleSorting();
};

const sortedRows = computed<T[]>(() => table.getSortedRowModel().rows.map((r) => r.original));

const totalPages = computed(() => {
  if (props.pageSize <= 0) return 1;
  if (props.serverSide) {
    return Math.max(1, Math.ceil((props.totalRows || 0) / props.pageSize));
  }
  return Math.max(1, table.getPageCount());
});

watch([query, sorting], () => {
  page.value = 1;
});

watch(
  () => props.rows.length,
  () => {
    if (!props.serverSide) page.value = 1;
  }
);

const displayedRows = computed<T[]>(() => {
  if (props.serverSide) return props.rows;
  return (props.pageSize > 0 ? table.getRowModel().rows : table.getSortedRowModel().rows).map(
    (r) => r.original
  );
});

const getRowId = (row: T, idx: number) => String(row[props.rowKey] ?? idx);

const updateSelected = (next: string[]) => {
  internalSelected.value = next;
  emit('update:selectedKeys', next);
};

const allVisibleSelected = computed(
  () =>
    displayedRows.value.length > 0 &&
    displayedRows.value.every((r, idx) => internalSelected.value.includes(getRowId(r, idx)))
);

const someVisibleSelected = computed(
  () =>
    !allVisibleSelected.value &&
    displayedRows.value.some((r, idx) => internalSelected.value.includes(getRowId(r, idx)))
);

const toggleSelectAll = () => {
  const visibleIds = displayedRows.value.map((r, idx) => getRowId(r, idx));
  if (allVisibleSelected.value) {
    const set = new Set(visibleIds);
    updateSelected(internalSelected.value.filter((id) => !set.has(id)));
  } else {
    updateSelected([...new Set([...internalSelected.value, ...visibleIds])]);
  }
};

const toggleSelectRow = (id: string) => {
  if (internalSelected.value.includes(id)) {
    updateSelected(internalSelected.value.filter((x) => x !== id));
  } else {
    updateSelected([...internalSelected.value, id]);
  }
};

const headPadClass = computed(() => {
  if (density.value === 'compact') return 'px-3.5 py-2';
  if (density.value === 'spacious') return 'px-4 py-3.5';
  return 'px-4 py-2.5';
});

const cellPadClass = computed(() => {
  if (density.value === 'compact') return 'px-3.5 py-2';
  if (density.value === 'spacious') return 'px-4 py-4';
  return 'px-4 py-3';
});

const alignClass = (align?: 'left' | 'center' | 'right') => {
  if (align === 'right') return 'text-right';
  if (align === 'center') return 'text-center';
  return 'text-left';
};

const skeletonWidths = ['76%', '58%', '84%', '66%', '50%'];
const colSpanCount = computed(() => visibleColumns.value.length + (props.selectable ? 1 : 0));

const densityModes: { id: DensityMode; label: string; icon: typeof List }[] = [
  { id: 'compact', label: 'Compact', icon: AlignJustify },
  { id: 'comfortable', label: 'Default', icon: List },
  { id: 'spacious', label: 'Relaxed', icon: Rows3 }
];

interface SavedTableView {
  id: string;
  name: string;
  query: string;
  sorting: SortingState;
  columnVisibility: ColumnVisibilityState;
  density: DensityMode;
}

const viewsStorageKey = computed(() => `vexa:table:views:${props.storageKey || 'default'}`);
const loadSavedViews = (): SavedTableView[] => {
  if (!props.savedViews || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(viewsStorageKey.value);
    return raw ? (JSON.parse(raw) as SavedTableView[]) : [];
  } catch {
    return [];
  }
};

const views = ref<SavedTableView[]>(loadSavedViews());
const activeViewId = ref<string>('');
const newViewName = ref('');

const persistViews = () => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(viewsStorageKey.value, JSON.stringify(views.value));
  } catch {
    /* ignore quota errors */
  }
};

const saveCurrentView = () => {
  const name = newViewName.value.trim();
  if (!name) return;
  const view: SavedTableView = {
    id: `v-${Date.now()}`,
    name,
    query: query.value,
    sorting: JSON.parse(JSON.stringify(sorting.value)) as SortingState,
    columnVisibility: { ...columnVisibility.value },
    density: density.value
  };
  views.value = [view, ...views.value.filter((v) => v.name.toLowerCase() !== name.toLowerCase())];
  activeViewId.value = view.id;
  newViewName.value = '';
  persistViews();
};

const applyView = (view: SavedTableView) => {
  query.value = view.query;
  sorting.value = [...view.sorting];
  columnVisibility.value = { ...view.columnVisibility };
  density.value = view.density;
  page.value = 1;
  activeViewId.value = view.id;
};

const deleteView = (id: string) => {
  views.value = views.value.filter((v) => v.id !== id);
  if (activeViewId.value === id) activeViewId.value = '';
  persistViews();
};

const resetViewState = () => {
  query.value = '';
  sorting.value = [];
  columnVisibility.value = {};
  density.value = props.compact ? 'compact' : 'comfortable';
  page.value = 1;
  activeViewId.value = '';
};

const exportExcluded = ref<Record<string, boolean>>({});
const isExportColumnChecked = (key: string) =>
  exportExcluded.value[key] === undefined ? isColumnVisible(key) : !exportExcluded.value[key];

const toggleExportColumn = (key: string, checked: boolean) => {
  exportExcluded.value = { ...exportExcluded.value, [key]: !checked };
};

const exportColumns = computed(() =>
  props.columns
    .filter((c) => isExportColumnChecked(c.key))
    .map((c) => ({ key: c.key as keyof T, label: c.label }))
);

const exportTargetRows = computed<T[]>(() => {
  if (internalSelected.value.length > 0) {
    const selectedSet = new Set(internalSelected.value);
    return sortedRows.value.filter((r, idx) => selectedSet.has(getRowId(r, idx)));
  }
  return sortedRows.value;
});

const runExport = (format: 'csv' | 'excel') => {
  if (exportColumns.value.length === 0 || exportTargetRows.value.length === 0) return;
  if (format === 'csv') {
    exportToCsv(props.exportFilename, exportTargetRows.value, exportColumns.value);
  } else {
    exportToExcel(props.exportFilename, exportTargetRows.value, props.title || 'Export', exportColumns.value);
  }
};
</script>

<template>
  <div class="vexa-table-wrap">
    <!-- Optional Pro Header / Control Bar -->
    <div
      v-if="
        title ||
        subtitle ||
        searchable ||
        densityToggle ||
        columnToggle ||
        savedViews ||
        exportable ||
        $slots.toolbar
      "
      class="vexa-no-print border-border bg-subtle/45 space-y-2.5 border-b px-4 py-3"
    >
      <!-- Row 1: Title / Search + Table Controls -->
      <div
        v-if="title || subtitle || searchable || densityToggle || columnToggle || savedViews || exportable"
        class="flex flex-wrap items-center justify-between gap-2.5"
      >
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          <div v-if="title || subtitle" class="mr-1 min-w-0">
            <div class="flex items-center gap-2">
              <h3 v-if="title" class="truncate text-xs font-semibold tracking-tight">{{ title }}</h3>
              <span
                class="font-mono-num border-border bg-card text-muted rounded-full border px-2 py-0.5 text-[10px] font-semibold"
              >
                {{ query ? `${sortedRows.length} / ${rows.length}` : rows.length }}
              </span>
            </div>
            <p v-if="subtitle" class="text-muted mt-0.5 truncate text-[11px]">
              {{ subtitle }}
            </p>
          </div>

          <div v-if="searchable" class="w-full sm:w-64 lg:w-72">
            <VSearchInput v-model="query" :placeholder="searchPlaceholder" />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <!-- Density Switcher -->
          <div
            v-if="densityToggle"
            class="border-border bg-card inline-flex items-center rounded-lg border p-0.5"
            role="group"
            aria-label="Row density"
          >
            <button
              v-for="mode in densityModes"
              :key="mode.id"
              type="button"
              :title="`${mode.label} density`"
              class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-all"
              :class="density === mode.id ? 'bg-primary-soft text-primary' : 'text-muted'"
              @click="density = mode.id"
            >
              <component :is="mode.icon" :size="12" />
            </button>
          </div>

          <!-- Saved Views -->
          <VPopover v-if="savedViews" title="Saved Views" width="16.5rem" align="right">
            <template #trigger>
              <button
                type="button"
                class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
              >
                <Bookmark class="text-primary" :size="12" />
                <span>Views</span>
                <span
                  v-if="views.length > 0"
                  class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]"
                >
                  {{ views.length }}
                </span>
              </button>
            </template>
            <template #default="{ close }">
              <div class="space-y-2.5">
                <form class="flex items-center gap-1.5" @submit.prevent="saveCurrentView">
                  <input
                    v-model="newViewName"
                    type="text"
                    placeholder="Save current view..."
                    class="vexa-input h-7 min-w-0 flex-1 rounded-md px-2 text-xs"
                  />
                  <button
                    type="submit"
                    :disabled="!newViewName.trim()"
                    aria-label="Save view"
                    class="vexa-btn-primary inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Plus :size="13" />
                  </button>
                </form>

                <div v-if="views.length > 0" class="max-h-44 space-y-1 overflow-y-auto">
                  <div
                    v-for="view in views"
                    :key="view.id"
                    class="flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs transition"
                    :class="activeViewId === view.id ? 'bg-primary-soft text-primary' : 'vexa-table-row'"
                  >
                    <button
                      type="button"
                      class="min-w-0 flex-1 cursor-pointer truncate text-left font-medium"
                      @click="
                        applyView(view);
                        close();
                      "
                    >
                      {{ view.name }}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete view"
                      class="text-muted hover:text-danger shrink-0 cursor-pointer p-0.5"
                      @click.stop="deleteView(view.id)"
                    >
                      <Trash2 :size="11" />
                    </button>
                  </div>
                </div>
                <p v-else class="text-muted py-1 text-[11px]">
                  Save your current search, sort, density, and visible columns.
                </p>

                <div class="border-border border-t pt-2">
                  <button
                    type="button"
                    class="text-muted hover:text-foreground inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium"
                    @click="
                      resetViewState();
                      close();
                    "
                  >
                    <RotateCcw :size="11" /> Reset table state
                  </button>
                </div>
              </div>
            </template>
          </VPopover>

          <!-- Custom Export Builder -->
          <VPopover v-if="exportable" title="Export Data" width="15.5rem" align="right">
            <template #trigger>
              <button
                type="button"
                class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
              >
                <Download class="text-primary" :size="12" />
                <span>Export</span>
              </button>
            </template>
            <template #default="{ close }">
              <div class="space-y-3">
                <div class="text-muted flex items-center justify-between text-[11px]">
                  <span>Columns to include</span>
                  <span class="font-mono-num font-semibold">
                    {{ exportTargetRows.length }}
                    {{ internalSelected.length > 0 ? 'selected' : 'rows' }}
                  </span>
                </div>
                <div class="flex max-h-40 flex-col gap-2 overflow-y-auto">
                  <VCheckbox
                    v-for="col in columns"
                    :key="`exp-${col.key}`"
                    :model-value="isExportColumnChecked(col.key)"
                    :label="col.label"
                    @update:model-value="toggleExportColumn(col.key, $event)"
                  />
                </div>
                <div class="border-border grid grid-cols-2 gap-1.5 border-t pt-2.5">
                  <button
                    type="button"
                    :disabled="exportColumns.length === 0 || exportTargetRows.length === 0"
                    class="vexa-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                    @click="
                      runExport('csv');
                      close();
                    "
                  >
                    <Download :size="12" /> CSV
                  </button>
                  <button
                    type="button"
                    :disabled="exportColumns.length === 0 || exportTargetRows.length === 0"
                    class="border-border bg-subtle text-foreground hover:bg-card inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
                    @click="
                      runExport('excel');
                      close();
                    "
                  >
                    <FileSpreadsheet :size="12" /> Excel
                  </button>
                </div>
              </div>
            </template>
          </VPopover>

          <!-- Column Visibility -->
          <VPopover v-if="columnToggle" title="Visible Columns" width="14rem" align="right">
            <template #trigger>
              <button
                type="button"
                class="vexa-btn-press bg-card border-border text-secondary shadow-subtle inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition hover:opacity-90"
              >
                <Columns3 class="text-primary" :size="12" />
                <span>Columns</span>
                <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
                  {{ visibleColumns.length }}/{{ columns.length }}
                </span>
              </button>
            </template>
            <div class="flex flex-col gap-2">
              <VCheckbox
                v-for="col in columns"
                :key="col.key"
                :model-value="isColumnVisible(col.key)"
                :label="col.label"
                @update:model-value="toggleColumn(col.key, $event)"
              />
              <div v-if="hiddenCount > 0" class="border-border border-t pt-2">
                <button
                  type="button"
                  class="text-primary inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition hover:opacity-80"
                  @click="resetColumns"
                >
                  <RotateCcw :size="11" /> Show all columns
                </button>
              </div>
            </div>
          </VPopover>
        </div>
      </div>

      <!-- Row 2: Custom Filter Toolbar Slot -->
      <div v-if="$slots.toolbar" class="border-border/60 flex flex-wrap items-center gap-2 border-t pt-2.5">
        <slot name="toolbar" />
      </div>
    </div>

    <!-- Animated Bulk Selection Bar -->
    <div
      v-if="selectable && internalSelected.length > 0"
      class="vexa-table-bulk-bar vexa-no-print flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs"
    >
      <div class="flex items-center gap-2">
        <span
          class="font-mono-num text-primary-foreground bg-primary-gradient inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
        >
          {{ internalSelected.length }}
        </span>
        <span class="font-semibold">row{{ internalSelected.length > 1 ? 's' : '' }} selected</span>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <slot name="bulk-actions" :selected-keys="internalSelected" :clear="() => updateSelected([])" />
        <button
          type="button"
          class="text-secondary inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition hover:opacity-80"
          @click="updateSelected([])"
        >
          <X :size="12" /> Clear
        </button>
      </div>
    </div>

    <!-- Scrollable Table Surface -->
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs" :class="{ 'vexa-table-striped': striped }">
        <thead class="vexa-table-thead text-2xs sticky top-0 z-10 uppercase">
          <tr>
            <th v-if="selectable" class="w-11" :class="headPadClass">
              <button
                type="button"
                role="checkbox"
                :aria-checked="someVisibleSelected ? 'mixed' : allVisibleSelected"
                aria-label="Select all visible rows"
                class="vexa-btn-press vexa-focus-ring flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border"
                :class="
                  allVisibleSelected || someVisibleSelected
                    ? 'bg-primary-gradient border-primary text-primary-foreground shadow-brand'
                    : 'bg-input border-border-strong'
                "
                @click="toggleSelectAll"
              >
                <Check v-if="allVisibleSelected" :size="11" :stroke-width="2.75" />
                <Minus v-else-if="someVisibleSelected" :size="11" :stroke-width="2.75" />
              </button>
            </th>
            <th
              v-for="col in visibleColumns"
              :key="col.key"
              :class="[
                headPadClass,
                alignClass(col.align),
                col.sortable ? 'vexa-table-th-sort' : '',
                sortKey === col.key ? 'vexa-table-th-active' : ''
              ]"
              :style="col.width ? { width: col.width } : undefined"
              @click="toggleSort(col)"
            >
              <span
                class="inline-flex items-center gap-1.5"
                :class="col.align === 'right' ? 'flex-row-reverse' : ''"
              >
                <span>{{ col.label }}</span>
                <template v-if="col.sortable">
                  <span
                    class="inline-flex h-4 w-4 items-center justify-center rounded"
                    :class="sortKey === col.key ? 'bg-primary-soft text-primary' : ''"
                  >
                    <ArrowUp v-if="sortKey === col.key && sortDir === 'asc'" :size="11" />
                    <ArrowDown v-else-if="sortKey === col.key && sortDir === 'desc'" :size="11" />
                    <ArrowUpDown v-else :size="11" class="opacity-45" />
                  </span>
                </template>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-if="loading">
            <tr v-for="n in skeletonRows" :key="`sk-${n}`" class="vexa-table-row">
              <td v-if="selectable" :class="cellPadClass">
                <VSkeleton height="15px" width="15px" />
              </td>
              <td v-for="(col, cIdx) in visibleColumns" :key="col.key" :class="cellPadClass">
                <VSkeleton
                  height="13px"
                  :width="col.align === 'right' ? '52%' : skeletonWidths[(n + cIdx) % skeletonWidths.length]"
                />
              </td>
            </tr>
          </template>

          <tr v-else-if="displayedRows.length === 0">
            <td :colspan="colSpanCount">
              <VEmptyState
                :title="query ? `No results for &quot;${query}&quot;` : emptyTitle"
                :description="
                  query ? 'Try a different keyword or clear your search filter.' : emptyDescription
                "
              >
                <template v-if="query" #action>
                  <button
                    type="button"
                    class="vexa-btn-press border-border bg-card text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                    @click="query = ''"
                  >
                    <RotateCcw :size="12" /> Clear Search
                  </button>
                </template>
              </VEmptyState>
            </td>
          </tr>

          <tr
            v-for="(row, idx) in displayedRows"
            v-else
            :key="getRowId(row, idx)"
            class="vexa-table-row"
            :class="[
              selectable && internalSelected.includes(getRowId(row, idx)) ? 'vexa-table-row-selected' : '',
              clickableRows ? 'cursor-pointer' : ''
            ]"
            @click="clickableRows ? emit('rowClick', row) : undefined"
          >
            <td v-if="selectable" :class="cellPadClass" @click.stop>
              <button
                type="button"
                role="checkbox"
                :aria-checked="internalSelected.includes(getRowId(row, idx))"
                aria-label="Select row"
                class="vexa-btn-press vexa-focus-ring flex h-4 w-4 cursor-pointer items-center justify-center rounded-[5px] border"
                :class="
                  internalSelected.includes(getRowId(row, idx))
                    ? 'bg-primary-gradient border-primary text-primary-foreground shadow-subtle'
                    : 'bg-input border-border-strong'
                "
                @click="toggleSelectRow(getRowId(row, idx))"
              >
                <Check v-if="internalSelected.includes(getRowId(row, idx))" :size="11" :stroke-width="2.75" />
              </button>
            </td>
            <td v-for="col in visibleColumns" :key="col.key" :class="[cellPadClass, alignClass(col.align)]">
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                {{ row[col.key] }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Built-in Pagination or Custom Footer -->
    <div v-if="pageSize > 0 && sortedRows.length > 0" class="border-border bg-subtle/35 border-t px-4 py-3">
      <VPagination
        v-model:page="page"
        :total-pages="totalPages"
        :showing="displayedRows.length"
        :total-items="sortedRows.length"
      />
    </div>
    <div v-else-if="$slots.footer" class="border-border bg-subtle/35 border-t px-4 py-3">
      <slot name="footer" />
    </div>
  </div>
</template>
