<script setup lang="ts">
import { ref } from 'vue';
import { vAutoAnimate } from '@formkit/auto-animate/vue';
import { INITIAL_KANBAN, type KanbanColumn, type KanbanTask } from '@/data';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import { VBadge, VButton, VDrawer, VInput, VPageHeader, VSelect, VTextarea } from '@/components/ui';
import { Plus, MessageSquare, Paperclip, ArrowRight, Trash2, Calendar } from '@lucide/vue';

const columns = ref<KanbanColumn[]>(
  INITIAL_KANBAN.map((c) => ({ ...c, tasks: c.tasks.map((t) => ({ ...t })) }))
);
const newTaskTitle = ref<Record<string, string>>({});
const dragging = ref<{ fromColIdx: number; taskId: string } | null>(null);
const dragOverColIdx = ref<number | null>(null);
const laneDots = ['var(--warning)', 'var(--primary)', 'var(--success)'];
const detailOpen = ref(false);
const activeTask = ref<{ colIdx: number; task: KanbanTask } | null>(null);

const openTaskDetail = (colIdx: number, task: KanbanTask) => {
  activeTask.value = { colIdx, task };
  detailOpen.value = true;
};

const changeTaskStage = (targetColTitle: string) => {
  if (!activeTask.value) return;
  const targetIdx = columns.value.findIndex((c) => c.title === targetColTitle);
  if (targetIdx === -1 || targetIdx === activeTask.value.colIdx) return;
  const { colIdx, task } = activeTask.value;
  columns.value[colIdx].tasks = columns.value[colIdx].tasks.filter((t) => t.id !== task.id);
  columns.value[targetIdx].tasks.push(task);
  activeTask.value = { colIdx: targetIdx, task };
  toast.info(`Moved to ${targetColTitle}`);
};

const addTask = (colId: string) => {
  const title = (newTaskTitle.value[colId] || '').trim();
  if (!title) return;
  const col = columns.value.find((c) => c.id === colId);
  if (!col) return;
  col.tasks.push({
    id: `k-${Date.now()}`,
    title,
    tag: 'App',
    tagColor: 'primary',
    dueDate: '05 Dec',
    comments: 0,
    attachments: 0,
    assignees: ['HA'],
    description: ''
  });
  newTaskTitle.value[colId] = '';
  toast.success('Task added', { description: `Added "${title}" to ${col.title}.` });
};

const moveTask = (fromColIdx: number, task: KanbanTask) => {
  const nextColIdx = (fromColIdx + 1) % columns.value.length;
  columns.value[fromColIdx].tasks = columns.value[fromColIdx].tasks.filter((t) => t.id !== task.id);
  columns.value[nextColIdx].tasks.push(task);
  toast.info(`Moved to ${columns.value[nextColIdx].title}`, { description: task.title });
};

const deleteTask = async (colIdx: number, taskId: string) => {
  const target = columns.value[colIdx]?.tasks.find((t) => t.id === taskId);
  const ok = await dialog.confirm({
    title: 'Delete Kanban Task?',
    description: target ? `Remove "${target.title}" permanently from this board?` : 'Remove this card?',
    tone: 'danger',
    confirmText: 'Delete Task'
  });
  if (!ok) return;
  columns.value[colIdx].tasks = columns.value[colIdx].tasks.filter((t) => t.id !== taskId);
  detailOpen.value = false;
  toast.success('Task removed');
};

const onDragStart = (fromColIdx: number, taskId: string, e: DragEvent) => {
  dragging.value = { fromColIdx, taskId };
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
  }
};

const onDropColumn = (targetColIdx: number) => {
  const payload = dragging.value;
  dragging.value = null;
  dragOverColIdx.value = null;
  if (!payload || payload.fromColIdx === targetColIdx) return;
  const sourceCol = columns.value[payload.fromColIdx];
  const targetCol = columns.value[targetColIdx];
  const task = sourceCol?.tasks.find((t) => t.id === payload.taskId);
  if (!task || !targetCol) return;
  sourceCol.tasks = sourceCol.tasks.filter((t) => t.id !== task.id);
  targetCol.tasks.push(task);
  toast.info(`Moved to ${targetCol.title}`, { description: task.title });
};
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <VPageHeader
      title="Kanban Board"
      subtitle="Organize sprint tasks, add cards, and advance items across workflow stages."
    >
      <template #actions>
        <VBadge variant="neutral"
          >{{ columns.reduce((acc, c) => acc + c.tasks.length, 0) }} total cards</VBadge
        >
      </template>
    </VPageHeader>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div
        v-for="(col, colIdx) in columns"
        :key="col.id"
        class="flex flex-col space-y-3 rounded-xl border p-3.5 transition-colors"
        :style="{
          borderColor: dragOverColIdx === colIdx ? 'var(--primary)' : 'var(--border-color)',
          backgroundColor:
            dragOverColIdx === colIdx
              ? 'color-mix(in srgb, var(--primary-soft) 45%, transparent)'
              : 'color-mix(in srgb, var(--bg-subtle) 60%, transparent)'
        }"
        @dragover.prevent="dragOverColIdx = colIdx"
        @dragleave="dragOverColIdx = dragOverColIdx === colIdx ? null : dragOverColIdx"
        @drop.prevent="onDropColumn(colIdx)"
      >
        <div class="flex items-center justify-between px-1">
          <div class="flex items-center gap-2">
            <span
              class="h-2 w-2 rounded-full"
              :style="{ backgroundColor: laneDots[colIdx % laneDots.length] }"
            />
            <h2 class="text-xs font-semibold tracking-wider uppercase">{{ col.title }}</h2>
          </div>
          <VBadge variant="neutral">{{ col.tasks.length }}</VBadge>
        </div>

        <div v-auto-animate="{ duration: 180 }" class="flex-1 space-y-2.5">
          <div
            v-for="task in col.tasks"
            :key="task.id"
            draggable="true"
            class="vexa-card-interactive cursor-grab space-y-2.5 p-4 active:cursor-grabbing"
            :class="dragging?.taskId === task.id ? 'opacity-50' : ''"
            @dragstart="onDragStart(colIdx, task.id, $event)"
            @dragend="
              dragging = null;
              dragOverColIdx = null;
            "
            @click="openTaskDetail(colIdx, task)"
          >
            <div class="flex items-center justify-between gap-2">
              <VBadge :variant="task.tagColor">{{ task.tag }}</VBadge>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  class="cursor-pointer rounded p-1 transition hover:opacity-80"
                  style="color: var(--primary)"
                  title="Move to next column"
                  @click.stop="moveTask(colIdx, task)"
                >
                  <ArrowRight :size="14" />
                </button>
                <button
                  type="button"
                  class="cursor-pointer rounded p-1 transition hover:opacity-80"
                  style="color: var(--danger)"
                  title="Delete task"
                  @click.stop="deleteTask(colIdx, task.id)"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>

            <p class="text-xs leading-snug font-semibold">{{ task.title }}</p>
            <p
              v-if="task.description"
              class="line-clamp-2 text-[11px] leading-relaxed"
              style="color: var(--text-secondary)"
            >
              {{ task.description }}
            </p>

            <div
              class="flex items-center justify-between border-t pt-2 text-[11px]"
              style="border-color: var(--border-color); color: var(--text-muted)"
            >
              <div class="flex items-center gap-2.5">
                <span class="inline-flex items-center gap-1 font-mono text-[10px]">
                  <Calendar :size="11" /> {{ task.dueDate }}
                </span>
                <span class="inline-flex items-center gap-1"
                  ><Paperclip :size="11" /> {{ task.attachments }}</span
                >
                <span class="inline-flex items-center gap-1"
                  ><MessageSquare :size="11" /> {{ task.comments }}</span
                >
              </div>
              <div class="flex -space-x-1.5">
                <span
                  v-for="a in task.assignees"
                  :key="a"
                  class="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white ring-2"
                  style="background-color: var(--primary); --tw-ring-color: var(--bg-card)"
                >
                  {{ a }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Add -->
        <form class="flex gap-2 pt-1" @submit.prevent="addTask(col.id)">
          <input
            v-model="newTaskTitle[col.id]"
            placeholder="+ Add task..."
            class="vexa-input flex-1 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            class="vexa-btn-primary cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold"
          >
            <Plus :size="14" />
          </button>
        </form>
      </div>
    </div>

    <VDrawer
      v-model:open="detailOpen"
      title="Edit Sprint Task"
      description="Update card details, due date, or move across workflow stages"
    >
      <div v-if="activeTask" class="space-y-4">
        <VInput v-model="activeTask.task.title" label="Task Title" />
        <VTextarea
          v-model="activeTask.task.description"
          label="Description"
          :rows="4"
          placeholder="Add implementation details..."
        />
        <div class="grid grid-cols-2 gap-3">
          <VInput v-model="activeTask.task.tag" label="Tag" />
          <VInput v-model="activeTask.task.dueDate" label="Due Date" />
        </div>
        <VSelect
          :model-value="columns[activeTask.colIdx]?.title ?? ''"
          label="Workflow Stage"
          :options="columns.map((c) => c.title)"
          @update:model-value="changeTaskStage($event)"
        />
      </div>
      <template v-if="activeTask" #footer>
        <VButton variant="danger" size="sm" @click="deleteTask(activeTask.colIdx, activeTask.task.id)">
          Delete
        </VButton>
        <VButton
          variant="primary"
          size="sm"
          @click="
            detailOpen = false;
            toast.success('Task updated');
          "
        >
          Save Changes
        </VButton>
      </template>
    </VDrawer>
  </div>
</template>
