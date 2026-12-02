<script setup lang="ts">
import { ref } from 'vue';
import {
  VAsyncSelect,
  VAuditDiffViewer,
  VBarcode,
  VBarcodeScanner,
  VButton,
  VCard,
  VCurrencyInput,
  VDataMatrix,
  VDateRangePicker,
  VDocStatusBar,
  VErrorBoundary,
  VLineItemsGrid,
  VTreeView
} from '@/components/ui';
import type { AsyncSelectOption } from '@/components/ui/widgets/VAsyncSelect.vue';
import type { ErpLineItem } from '@/components/ui/widgets/VLineItemsGrid.vue';
import type { TreeNode } from '@/components/ui/widgets/VTreeView.vue';
import { toast } from '@/composables/useToast';

const docStep = ref('approved');
const docSteps = [
  { key: 'draft', label: 'Draft' },
  { key: 'pending', label: 'Pending Approval' },
  { key: 'approved', label: 'Approved' },
  { key: 'posted', label: 'Posted' }
];

const amountIdr = ref('12500000.50');
const dateRange = ref({ start: '2026-12-01', end: '2026-12-31' });
const selectedSku = ref<string | null>('LKB-48-100');

const catalog: AsyncSelectOption[] = [
  { value: 'LKB-48-100', label: 'OPP Tape 48mm × 100y Bening', subtitle: 'Stock: 4,280 Roll · Gudang Jadi' },
  { value: 'LKB-48-90C', label: 'OPP Tape 48mm × 90y Coklat', subtitle: 'Stock: 2,150 Roll · Gudang Online' },
  { value: 'JMB-1280', label: 'Jumbo Roll BOPP 1280mm × 4000m', subtitle: 'Stock: 34 Roll · Bahan Baku' },
  {
    value: 'PBF-AMX500',
    label: 'Amoxicillin 500mg Box (NIE DKL1234567890A1)',
    subtitle: 'FEFO Batch B2608 · ED 2027-08'
  }
];

const searchCatalog = async (q: string) => {
  const term = q.trim().toLowerCase();
  if (!term) return catalog;
  return catalog.filter(
    (item) => item.label.toLowerCase().includes(term) || item.value.toLowerCase().includes(term)
  );
};

const coaTree: TreeNode[] = [
  {
    id: '1-0000',
    code: '1-0000',
    label: 'Aset',
    badge: 'Header',
    children: [
      {
        id: '1-1000',
        code: '1-1000',
        label: 'Aset Lancar',
        children: [
          { id: '1-1100', code: '1-1100', label: 'Kas & Bank', badge: 'Dr' },
          { id: '1-1200', code: '1-1200', label: 'Piutang Usaha B2B', badge: 'Dr' },
          { id: '1-1410', code: '1-1410', label: 'Persediaan Barang Jadi', badge: 'Dr' }
        ]
      }
    ]
  },
  {
    id: '2-0000',
    code: '2-0000',
    label: 'Liabilitas',
    badge: 'Header',
    children: [{ id: '2-1100', code: '2-1100', label: 'Hutang Usaha', badge: 'Kr' }]
  }
];
const selectedCoa = ref<string | null>('1-1100');

const lineItems = ref<ErpLineItem[]>([
  {
    id: 'li-1',
    sku: 'LKB-48-100',
    description: 'OPP Tape 48mm × 100y Bening (1 Dus = 72 Roll)',
    qty: '72',
    unit: 'Roll',
    unitPrice: '12500',
    discountPct: '5'
  },
  {
    id: 'li-2',
    sku: 'LKB-48-90C',
    description: 'OPP Tape 48mm × 90y Coklat',
    qty: '36',
    unit: 'Roll',
    unitPrice: '11800',
    discountPct: '0'
  }
]);
</script>

<template>
  <VCard
    title="Enterprise ERP & PBF Kit"
    subtitle="Live interactive preview of Vexa v2.7 ERP & pharmaceutical components"
  >
    <div class="space-y-6">
      <VDocStatusBar
        doc-number="SO-2026-00418"
        :steps="docSteps"
        :current-step="docStep"
        :locked-period="docStep === 'posted'"
      >
        <template #actions>
          <VButton size="xs" variant="secondary" @click="docStep = docStep === 'posted' ? 'draft' : 'posted'">
            {{ docStep === 'posted' ? 'Reset Draft' : 'Post Document' }}
          </VButton>
        </template>
      </VDocStatusBar>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <VCurrencyInput v-model="amountIdr" currency="IDR" label="Contract Value (NUMERIC 18,2)" />
        <VAsyncSelect
          v-model="selectedSku"
          label="Async SKU / Item Lookup"
          initial-label="OPP Tape 48mm × 100y Bening"
          :on-search="searchCatalog"
        />
        <VDateRangePicker v-model="dateRange" label="Accounting Period Range" />
      </div>

      <VErrorBoundary fallback-title="Line Items Grid Error">
        <VLineItemsGrid v-model="lineItems" :tax-rate-pct="11" currency="IDR" />
      </VErrorBoundary>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <VTreeView
          :nodes="coaTree"
          :selected-id="selectedCoa"
          @select="
            (node) => {
              selectedCoa = node.id;
              toast.info(`Selected ${node.code} ${node.label}`);
            }
          "
        />
        <VAuditDiffViewer
          title="CDOB / ERP Audit Trail Snapshot"
          :before="{ creditLimit: 50000000, status: 'Active', batch: 'B2608' }"
          :after="{ creditLimit: 75000000, status: 'Active', batch: 'B2609' }"
        />
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          class="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4"
        >
          <span class="text-xs font-semibold text-[var(--text-primary)]">1D Carton / Resi Barcode</span>
          <VBarcode value="BLI-2026-00418" format="CODE128" />
        </div>
        <div
          class="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4"
        >
          <span class="text-xs font-semibold text-[var(--text-primary)]">GS1 DataMatrix 2D (BPOM)</span>
          <VDataMatrix value="(01)08991234567891(17)271231(10)B2608" label="NIE · ED 2027-12 · B2608" />
        </div>
        <VBarcodeScanner
          label="Packing / Opname Scanner"
          @scan="(code) => toast.success('Barcode scanned', { description: code })"
        />
      </div>
    </div>
  </VCard>
</template>
