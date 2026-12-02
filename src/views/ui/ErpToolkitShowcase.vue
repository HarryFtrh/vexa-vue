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
  { key: 'pending', label: 'Pending Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'posted', label: 'Posted' }
];

const amountUsd = ref('12500.50');
const dateRange = ref({ start: '2026-12-01', end: '2026-12-31' });
const selectedSku = ref<string | null>('SKU-1001');

const catalog: AsyncSelectOption[] = [
  { value: 'SKU-1001', label: 'Industrial Sensor Module A1', subtitle: 'Stock: 420 Units · Main Warehouse' },
  {
    value: 'SKU-2040',
    label: 'Heavy-Duty Packaging Carton',
    subtitle: 'Stock: 1,850 Units · Fulfillment Hub'
  },
  { value: 'SKU-3095', label: 'Precision Assembly Kit Pro', subtitle: 'Stock: 64 Units · Production Floor' },
  { value: 'SKU-4120', label: 'Cold-Chain Storage Container', subtitle: 'Lot B2608 · Exp 2027-08' }
];

const searchCatalog = async (q: string) => {
  const term = q.trim().toLowerCase();
  if (!term) return catalog;
  return catalog.filter(
    (item) => item.label.toLowerCase().includes(term) || item.value.toLowerCase().includes(term)
  );
};

const accountTree: TreeNode[] = [
  {
    id: '1-0000',
    code: '1-0000',
    label: 'Assets',
    badge: 'Group',
    children: [
      {
        id: '1-1000',
        code: '1-1000',
        label: 'Current Assets',
        children: [
          { id: '1-1100', code: '1-1100', label: 'Cash & Bank', badge: 'Dr' },
          { id: '1-1200', code: '1-1200', label: 'Accounts Receivable', badge: 'Dr' },
          { id: '1-1400', code: '1-1400', label: 'Finished Goods Inventory', badge: 'Dr' }
        ]
      }
    ]
  },
  {
    id: '2-0000',
    code: '2-0000',
    label: 'Liabilities',
    badge: 'Group',
    children: [{ id: '2-1100', code: '2-1100', label: 'Accounts Payable', badge: 'Cr' }]
  }
];
const selectedAccount = ref<string | null>('1-1100');

const lineItems = ref<ErpLineItem[]>([
  {
    id: 'li-1',
    sku: 'SKU-1001',
    description: 'Industrial Sensor Module A1 (Standard Pack)',
    qty: '10',
    unit: 'Unit',
    unitPrice: '450',
    discountPct: '5'
  },
  {
    id: 'li-2',
    sku: 'SKU-2040',
    description: 'Heavy-Duty Packaging Carton',
    qty: '25',
    unit: 'Box',
    unitPrice: '32',
    discountPct: '0'
  }
]);
</script>

<template>
  <VCard
    title="Enterprise Operations Kit"
    subtitle="Interactive preview of Vexa's precision inputs, workflow bars, hierarchy trees, barcodes, and audit diff viewers"
  >
    <div class="space-y-6">
      <VDocStatusBar
        doc-number="DOC-2026-00418"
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
        <VCurrencyInput v-model="amountUsd" currency="USD" label="Contract Value (Decimal-Safe)" />
        <VAsyncSelect
          v-model="selectedSku"
          label="Async Record Lookup"
          initial-label="Industrial Sensor Module A1"
          :on-search="searchCatalog"
        />
        <VDateRangePicker v-model="dateRange" label="Reporting Period Range" />
      </div>

      <VErrorBoundary fallback-title="Line Items Grid Error">
        <VLineItemsGrid v-model="lineItems" :tax-rate-pct="10" currency="USD" />
      </VErrorBoundary>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <VTreeView
          :nodes="accountTree"
          :selected-id="selectedAccount"
          @select="
            (node) => {
              selectedAccount = node.id;
              toast.info(`Selected ${node.code} ${node.label}`);
            }
          "
        />
        <VAuditDiffViewer
          title="Audit Trail Snapshot"
          :before="{ creditLimit: 50000, status: 'Active', tier: 'Standard' }"
          :after="{ creditLimit: 75000, status: 'Active', tier: 'Enterprise' }"
        />
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          class="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4"
        >
          <span class="text-xs font-semibold text-[var(--text-primary)]">1D Shipping / SKU Barcode</span>
          <VBarcode value="VXA-2026-00418" format="CODE128" />
        </div>
        <div
          class="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4"
        >
          <span class="text-xs font-semibold text-[var(--text-primary)]">GS1 DataMatrix 2D</span>
          <VDataMatrix value="(01)08991234567891(17)271231(10)B2608" label="GTIN · EXP 2027-12 · LOT B2608" />
        </div>
        <VBarcodeScanner
          label="Camera & USB Scanner"
          @scan="(code) => toast.success('Barcode scanned', { description: code })"
        />
      </div>
    </div>
  </VCard>
</template>
