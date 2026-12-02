<script setup lang="ts">
import { computed } from 'vue';
import { Plus, Trash2 } from '@lucide/vue';
import { calcLineTotal, calcTax, formatCurrency, sumDecimals } from '@/utils/decimal';

export interface LineItem {
  id: string;
  sku: string;
  description: string;
  qty: string;
  unit: string;
  unitPrice: string;
  discountPct: string;
}

/** @deprecated Prefer `LineItem` */
export type ErpLineItem = LineItem;

const props = withDefaults(
  defineProps<{
    modelValue: ErpLineItem[];
    taxRatePct?: number;
    currency?: string;
    readonly?: boolean;
  }>(),
  {
    taxRatePct: 10,
    currency: 'USD',
    readonly: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [items: ErpLineItem[]];
}>();

function updateField(index: number, field: keyof ErpLineItem, value: string) {
  const next = props.modelValue.map((item, idx) => (idx === index ? { ...item, [field]: value } : item));
  emit('update:modelValue', next);
}

function addRow() {
  emit('update:modelValue', [
    ...props.modelValue,
    {
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sku: '',
      description: '',
      qty: '1',
      unit: 'Unit',
      unitPrice: '0',
      discountPct: '0'
    }
  ]);
}

function removeRow(index: number) {
  emit(
    'update:modelValue',
    props.modelValue.filter((_, idx) => idx !== index)
  );
}

function safeNum(raw: string): string {
  const cleaned = raw.trim();
  return cleaned && !Number.isNaN(Number(cleaned)) ? cleaned : '0';
}

function onGridKeydown(e: KeyboardEvent) {
  if (!props.readonly && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    addRow();
  }
}

const lineTotals = computed(() =>
  props.modelValue.map((row) =>
    calcLineTotal(safeNum(row.qty), safeNum(row.unitPrice), safeNum(row.discountPct))
  )
);

const subtotal = computed(() => sumDecimals(lineTotals.value));
const taxAmount = computed(() => calcTax(subtotal.value, props.taxRatePct));
const grandTotal = computed(() => subtotal.value.plus(taxAmount.value));
</script>

<template>
  <div
    class="border-border bg-card overflow-hidden rounded-[var(--radius-md)] border"
    @keydown="onGridKeydown"
  >
    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-xs">
        <thead>
          <tr
            class="border-border bg-subtle/60 text-muted border-b text-left text-[11px] font-semibold tracking-wide uppercase"
          >
            <th class="w-32 px-3 py-2.5">SKU / Code</th>
            <th class="px-3 py-2.5">Description</th>
            <th class="w-24 px-3 py-2.5 text-right">Qty</th>
            <th class="w-24 px-3 py-2.5">Unit</th>
            <th class="w-36 px-3 py-2.5 text-right">Unit Price</th>
            <th class="w-20 px-3 py-2.5 text-right">Disc %</th>
            <th class="w-36 px-3 py-2.5 text-right">Line Total</th>
            <th v-if="!readonly" class="w-10 px-2 py-2.5"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border-color)]">
          <tr v-for="(row, idx) in modelValue" :key="row.id" class="hover:bg-subtle/30">
            <td class="px-2 py-1.5">
              <input
                :value="row.sku"
                :disabled="readonly"
                placeholder="SKU-001"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs outline-none"
                @input="updateField(idx, 'sku', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                :value="row.description"
                :disabled="readonly"
                placeholder="Item description…"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 text-xs outline-none"
                @input="updateField(idx, 'description', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                :value="row.qty"
                :disabled="readonly"
                inputmode="decimal"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs outline-none"
                @input="updateField(idx, 'qty', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                :value="row.unit"
                :disabled="readonly"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 text-xs outline-none"
                @input="updateField(idx, 'unit', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                :value="row.unitPrice"
                :disabled="readonly"
                inputmode="decimal"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs outline-none"
                @input="updateField(idx, 'unitPrice', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="px-2 py-1.5">
              <input
                :value="row.discountPct"
                :disabled="readonly"
                inputmode="decimal"
                class="text-foreground focus:border-primary focus:bg-input w-full rounded border border-transparent bg-transparent px-2 py-1 text-right font-mono text-xs outline-none"
                @input="updateField(idx, 'discountPct', ($event.target as HTMLInputElement).value)"
              />
            </td>
            <td class="text-foreground px-3 py-1.5 text-right font-mono font-semibold">
              {{ formatCurrency(lineTotals[idx] ?? 0, 'en-US', currency) }}
            </td>
            <td v-if="!readonly" class="px-2 py-1.5 text-center">
              <button
                type="button"
                aria-label="Remove row"
                class="text-muted hover:bg-danger-soft hover:text-danger rounded p-1"
                @click="removeRow(idx)"
              >
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      class="border-border bg-subtle/30 flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3"
    >
      <button
        v-if="!readonly"
        type="button"
        class="border-border bg-card text-foreground hover:border-primary hover:text-primary inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium"
        @click="addRow"
      >
        <Plus class="h-3.5 w-3.5" />
        Add Line Item
      </button>
      <div v-else />

      <div class="flex flex-wrap items-center gap-5 text-xs">
        <div>
          <span class="text-muted">Subtotal: </span>
          <span class="text-foreground font-mono font-semibold">
            {{ formatCurrency(subtotal, 'en-US', currency) }}
          </span>
        </div>
        <div>
          <span class="text-muted">Tax {{ taxRatePct }}%: </span>
          <span class="text-foreground font-mono font-semibold">
            {{ formatCurrency(taxAmount, 'en-US', currency) }}
          </span>
        </div>
        <div class="text-sm">
          <span class="text-muted font-medium">Grand Total: </span>
          <span class="text-primary font-mono font-bold">
            {{ formatCurrency(grandTotal, 'en-US', currency) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
