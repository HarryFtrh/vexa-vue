<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronDown, ChevronRight, Folder, FileText, Search } from '@lucide/vue';

export interface TreeNode {
  id: string;
  label: string;
  code?: string;
  badge?: string;
  children?: TreeNode[];
}

const props = withDefaults(
  defineProps<{
    nodes: TreeNode[];
    selectedId?: string | null;
    searchable?: boolean;
    searchPlaceholder?: string;
  }>(),
  {
    selectedId: null,
    searchable: true,
    searchPlaceholder: 'Filter hierarchy (e.g. COA code, warehouse, BOM)…'
  }
);

const emit = defineEmits<{
  select: [node: TreeNode];
}>();

const query = ref('');
const expanded = ref<Record<string, boolean>>({});

function toggle(id: string) {
  expanded.value[id] = !expanded.value[id];
}

interface FlatRow {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
}

const flattened = computed<FlatRow[]>(() => {
  const q = query.value.trim().toLowerCase();
  const rows: FlatRow[] = [];

  const matchesTree = (node: TreeNode): boolean => {
    if (!q) return true;
    const text = `${node.code ?? ''} ${node.label}`.toLowerCase();
    if (text.includes(q)) return true;
    return Boolean(node.children?.some(matchesTree));
  };

  const walk = (list: TreeNode[], depth: number) => {
    for (const node of list) {
      if (!matchesTree(node)) continue;
      const hasChildren = Boolean(node.children && node.children.length > 0);
      rows.push({ node, depth, hasChildren });
      if (hasChildren && (q || expanded.value[node.id])) {
        walk(node.children!, depth + 1);
      }
    }
  };

  walk(props.nodes, 0);
  return rows;
});
</script>

<template>
  <div class="rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] p-3">
    <div
      v-if="searchable"
      class="mb-2.5 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-input)] px-2.5 py-1.5"
    >
      <Search class="h-3.5 w-3.5 text-[var(--text-muted)]" />
      <input
        v-model="query"
        type="text"
        :placeholder="searchPlaceholder"
        class="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none"
      />
    </div>

    <div class="max-h-80 space-y-0.5 overflow-y-auto">
      <div
        v-for="row in flattened"
        :key="row.node.id"
        class="flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs transition-colors"
        :style="{ paddingLeft: `${row.depth * 18 + 8}px` }"
        :class="
          selectedId === row.node.id
            ? 'bg-[var(--primary)]/14 font-semibold text-[var(--primary)]'
            : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
        "
      >
        <button
          v-if="row.hasChildren"
          type="button"
          class="flex h-4 w-4 items-center justify-center text-[var(--text-muted)]"
          @click.stop="toggle(row.node.id)"
        >
          <ChevronDown v-if="query || expanded[row.node.id]" class="h-3.5 w-3.5" />
          <ChevronRight v-else class="h-3.5 w-3.5" />
        </button>
        <span v-else class="inline-block w-4" />

        <Folder v-if="row.hasChildren" class="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
        <FileText v-else class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />

        <button
          type="button"
          class="flex flex-1 items-center justify-between gap-2 text-left"
          @click="emit('select', row.node)"
        >
          <span class="truncate">
            <span v-if="row.node.code" class="mr-1.5 font-mono text-[11px] opacity-75">
              {{ row.node.code }}
            </span>
            {{ row.node.label }}
          </span>
          <span
            v-if="row.node.badge"
            class="shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
          >
            {{ row.node.badge }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
