<script setup lang="ts">
import { computed, ref } from 'vue';
import { Bold, Code, Eye, Heading2, Italic, Link2, List, PenLine, Quote } from '@lucide/vue';

interface InlinePart {
  kind: 'text' | 'bold' | 'italic' | 'code';
  text: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: string;
    label?: string;
    placeholder?: string;
    rows?: number;
  }>(),
  { label: '', placeholder: 'Write using Markdown formatting...', rows: 6 }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const mode = ref<'write' | 'preview'>('write');
const textareaEl = ref<HTMLTextAreaElement | null>(null);

const insertSyntax = (before: string, after = '', fallback = 'text') => {
  const el = textareaEl.value;
  if (!el) {
    emit('update:modelValue', `${props.modelValue}${before}${fallback}${after}`);
    return;
  }
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const selected = props.modelValue.slice(start, end) || fallback;
  const next = props.modelValue.slice(0, start) + before + selected + after + props.modelValue.slice(end);
  emit('update:modelValue', next);
};

const parseInline = (line: string): InlinePart[] => {
  const parts: InlinePart[] = [];
  const regex = /(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g;
  let last = 0;
  for (const m of line.matchAll(regex)) {
    const idx = m.index ?? 0;
    if (idx > last) parts.push({ kind: 'text', text: line.slice(last, idx) });
    const raw = m[0];
    if (raw.startsWith('**')) parts.push({ kind: 'bold', text: raw.slice(2, -2) });
    else if (raw.startsWith('_')) parts.push({ kind: 'italic', text: raw.slice(1, -1) });
    else parts.push({ kind: 'code', text: raw.slice(1, -1) });
    last = idx + raw.length;
  }
  if (last < line.length) parts.push({ kind: 'text', text: line.slice(last) });
  return parts.length ? parts : [{ kind: 'text', text: ' ' }];
};

const previewBlocks = computed(() =>
  props.modelValue.split('\n').map((line) => {
    if (line.startsWith('## ')) return { type: 'h2', parts: parseInline(line.slice(3)) };
    if (line.startsWith('> ')) return { type: 'quote', parts: parseInline(line.slice(2)) };
    if (line.startsWith('- ')) return { type: 'li', parts: parseInline(line.slice(2)) };
    return { type: 'p', parts: parseInline(line) };
  })
);
</script>

<template>
  <div class="space-y-1.5">
    <label v-if="label" class="block text-xs font-medium" style="color: var(--text-secondary)">
      {{ label }}
    </label>
    <div
      class="overflow-hidden rounded-lg border"
      style="border-color: var(--border-color); background-color: var(--bg-card)"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b px-2.5 py-1.5"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <div class="flex items-center gap-0.5">
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Bold"
            @click="insertSyntax('**', '**', 'bold text')"
          >
            <Bold :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Italic"
            @click="insertSyntax('_', '_', 'italic text')"
          >
            <Italic :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Heading"
            @click="insertSyntax('\n## ', '', 'Section Title')"
          >
            <Heading2 :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Bullet List"
            @click="insertSyntax('\n- ', '', 'List item')"
          >
            <List :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Quote"
            @click="insertSyntax('\n> ', '', 'Quoted note')"
          >
            <Quote :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Inline Code"
            @click="insertSyntax('`', '`', 'code')"
          >
            <Code :size="13" />
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-1.5 transition hover:opacity-75"
            style="color: var(--text-secondary)"
            title="Link"
            @click="insertSyntax('[', '](https://vexa.dev)', 'Vexa Docs')"
          >
            <Link2 :size="13" />
          </button>
        </div>

        <div
          class="inline-flex rounded-md border p-0.5 text-[11px]"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <button
            type="button"
            class="flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium transition"
            :style="
              mode === 'write'
                ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
                : { color: 'var(--text-muted)' }
            "
            @click="mode = 'write'"
          >
            <PenLine :size="11" /> Write
          </button>
          <button
            type="button"
            class="flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium transition"
            :style="
              mode === 'preview'
                ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }
                : { color: 'var(--text-muted)' }
            "
            @click="mode = 'preview'"
          >
            <Eye :size="11" /> Preview
          </button>
        </div>
      </div>

      <textarea
        v-if="mode === 'write'"
        ref="textareaEl"
        :rows="rows"
        :value="modelValue"
        :placeholder="placeholder"
        class="w-full resize-y bg-transparent p-3 font-mono text-xs leading-relaxed outline-none"
        style="color: var(--text-primary)"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />

      <div v-else class="min-h-[140px] space-y-1.5 p-3 text-xs leading-relaxed">
        <template v-for="(block, i) in previewBlocks" :key="i">
          <h4 v-if="block.type === 'h2'" class="pt-1 text-sm font-bold">
            <template v-for="(p, pi) in block.parts" :key="pi">
              <strong v-if="p.kind === 'bold'">{{ p.text }}</strong>
              <em v-else-if="p.kind === 'italic'">{{ p.text }}</em>
              <code
                v-else-if="p.kind === 'code'"
                class="rounded px-1 py-0.5 font-mono text-[11px]"
                style="background-color: var(--bg-subtle)"
              >
                {{ p.text }}
              </code>
              <span v-else>{{ p.text }}</span>
            </template>
          </h4>
          <blockquote
            v-else-if="block.type === 'quote'"
            class="border-l-2 pl-2.5 italic"
            style="border-color: var(--primary); color: var(--text-secondary)"
          >
            <template v-for="(p, pi) in block.parts" :key="pi">
              <strong v-if="p.kind === 'bold'">{{ p.text }}</strong>
              <em v-else-if="p.kind === 'italic'">{{ p.text }}</em>
              <code
                v-else-if="p.kind === 'code'"
                class="rounded px-1 py-0.5 font-mono text-[11px]"
                style="background-color: var(--bg-subtle)"
              >
                {{ p.text }}
              </code>
              <span v-else>{{ p.text }}</span>
            </template>
          </blockquote>
          <div v-else-if="block.type === 'li'" class="flex gap-1.5">
            <span style="color: var(--primary)">•</span>
            <span>
              <template v-for="(p, pi) in block.parts" :key="pi">
                <strong v-if="p.kind === 'bold'">{{ p.text }}</strong>
                <em v-else-if="p.kind === 'italic'">{{ p.text }}</em>
                <code
                  v-else-if="p.kind === 'code'"
                  class="rounded px-1 py-0.5 font-mono text-[11px]"
                  style="background-color: var(--bg-subtle)"
                >
                  {{ p.text }}
                </code>
                <span v-else>{{ p.text }}</span>
              </template>
            </span>
          </div>
          <p v-else style="color: var(--text-secondary)">
            <template v-for="(p, pi) in block.parts" :key="pi">
              <strong v-if="p.kind === 'bold'">{{ p.text }}</strong>
              <em v-else-if="p.kind === 'italic'">{{ p.text }}</em>
              <code
                v-else-if="p.kind === 'code'"
                class="rounded px-1 py-0.5 font-mono text-[11px]"
                style="background-color: var(--bg-subtle)"
              >
                {{ p.text }}
              </code>
              <span v-else>{{ p.text }}</span>
            </template>
          </p>
        </template>
      </div>
    </div>
  </div>
</template>
