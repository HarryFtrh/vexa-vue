<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_INVOICES, type InvoiceRecord } from '@/data';
import {
  VBadge,
  VButton,
  VDatePicker,
  VDescriptionList,
  VEmptyState,
  VInput,
  VPageHeader,
  VSearchInput,
  VSelect,
  VStatCard,
  VTextarea
} from '@/components/ui';
import { dialog } from '@/composables/useDialog';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  FileText,
  Plus,
  Printer,
  Send,
  Trash2
} from '@lucide/vue';

const invoices = ref<InvoiceRecord[]>(
  INITIAL_INVOICES.map((i) => ({ ...i, items: i.items.map((x) => ({ ...x })) }))
);
const search = ref('');
const statusFilter = ref('All');
const selected = ref<InvoiceRecord | null>(null);
const builderOpen = ref(false);

const createEmptyDraft = () => ({
  client: '',
  company: '',
  clientEmail: '',
  issuedDate: '2026-12-21',
  dueDate: '2027-01-05',
  notes: 'Payment due within 14 days via bank transfer or corporate card.',
  items: [{ name: 'Enterprise SaaS License', description: 'Annual workspace seat pack', qty: 1, price: 1200 }]
});

const draft = ref(createEmptyDraft());

const nextInvoiceNumber = computed(() => `#INV-${5040 + invoices.value.length}`);

const draftSubtotal = computed(() =>
  draft.value.items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0)
);
const draftTax = computed(() => Math.round(draftSubtotal.value * 0.11));
const draftTotal = computed(() => draftSubtotal.value + draftTax.value);

const kpis = computed(() => {
  const total = invoices.value.reduce((s, i) => s + i.total, 0);
  const paid = invoices.value.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  const pending = invoices.value
    .filter((i) => i.status === 'Sent' || i.status === 'Partial')
    .reduce((s, i) => s + i.balance, 0);
  const overdue = invoices.value.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.balance, 0);
  return { total, paid, pending, overdue };
});

const filtered = computed(() =>
  invoices.value.filter((inv) => {
    const q = search.value.trim().toLowerCase();
    const matchQ =
      !q ||
      inv.id.toLowerCase().includes(q) ||
      inv.client.toLowerCase().includes(q) ||
      inv.company.toLowerCase().includes(q);
    const matchS = statusFilter.value === 'All' || inv.status === statusFilter.value;
    return matchQ && matchS;
  })
);

const statusColor = (status: InvoiceRecord['status']) => {
  if (status === 'Paid') return 'success';
  if (status === 'Overdue') return 'danger';
  if (status === 'Partial') return 'warning';
  if (status === 'Sent') return 'info';
  return 'neutral';
};

const markPaid = (inv: InvoiceRecord) => {
  inv.status = 'Paid';
  inv.balance = 0;
};

const addLineItem = () => {
  draft.value.items.push({ name: '', description: '', qty: 1, price: 250 });
};

const removeLineItem = (idx: number) => {
  if (draft.value.items.length <= 1) return;
  draft.value.items.splice(idx, 1);
};

const saveInvoice = (status: 'Sent' | 'Draft') => {
  if (!draft.value.client.trim() || !draft.value.company.trim()) {
    dialog.warning('Missing required fields', 'Client & company name are required.');
    return;
  }
  const newInv: InvoiceRecord = {
    id: nextInvoiceNumber.value,
    client: draft.value.client.trim(),
    company: draft.value.company.trim(),
    clientEmail: draft.value.clientEmail.trim() || 'finance@client.io',
    issuedDate: draft.value.issuedDate || '2026-12-21',
    dueDate: draft.value.dueDate || '2027-01-05',
    total: draftTotal.value,
    balance: draftTotal.value,
    status,
    items: draft.value.items.map((x) => ({
      name: x.name || 'Service Item',
      description: x.description || 'Workspace subscription',
      qty: Number(x.qty || 1),
      price: Number(x.price || 0)
    }))
  };
  invoices.value.unshift(newInv);
  builderOpen.value = false;
  draft.value = createEmptyDraft();
  dialog.alert({
    title: status === 'Draft' ? `Draft ${newInv.id} saved` : `Invoice ${newInv.id} issued`,
    description: `Total $${newInv.total.toLocaleString()} (incl. 11% tax).`,
    tone: 'success',
    timer: 2000
  });
};

const printInvoice = () => window.print();
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <!-- Full-Page Invoice Builder -->
    <template v-if="builderOpen">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <VButton variant="secondary" size="sm" @click="builderOpen = false">
            <ArrowLeft :size="14" /> Back to Invoices
          </VButton>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-base font-bold tracking-tight">Create New Invoice</h1>
              <span
                class="font-mono-num bg-primary-soft text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              >
                {{ nextInvoiceNumber }}
              </span>
            </div>
            <p class="text-muted text-xs">
              Fill client billing details and dynamic line items with automatic 11% tax calculation.
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <!-- Left: Full-Width Invoice Form -->
        <div class="space-y-5 xl:col-span-8">
          <div class="vexa-card space-y-5 p-5 sm:p-6">
            <div class="border-border/60 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5">
              <div>
                <h2 class="text-[15px] font-semibold tracking-tight">Client &amp; Billing Details</h2>
                <p class="text-muted mt-0.5 text-xs">Recipient information and payment schedule</p>
              </div>
              <span class="text-muted font-mono text-xs">Issuer: Vexa Studio</span>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <VInput v-model="draft.client" label="Client Name" placeholder="Nadia Putri" required />
              <VInput v-model="draft.company" label="Company" placeholder="Northstar Labs" required />
              <VInput
                v-model="draft.clientEmail"
                label="Billing Email"
                type="email"
                placeholder="finance@northstar.id"
              />
              <div class="grid grid-cols-2 gap-3">
                <VDatePicker v-model="draft.issuedDate" label="Issue Date" />
                <VDatePicker v-model="draft.dueDate" label="Due Date" />
              </div>
            </div>
          </div>

          <div class="vexa-card space-y-4 p-5 sm:p-6">
            <div class="border-border/60 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5">
              <div>
                <h2 class="text-[15px] font-semibold tracking-tight">Line Items</h2>
                <p class="text-muted mt-0.5 text-xs">Products, licenses, or billable services</p>
              </div>
              <VButton variant="secondary" size="sm" @click="addLineItem">
                <Plus :size="14" /> Add Line Item
              </VButton>
            </div>

            <div class="space-y-3">
              <div
                v-for="(item, idx) in draft.items"
                :key="idx"
                class="border-border/80 bg-card rounded-xl border p-4 transition-colors"
              >
                <div class="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div class="md:col-span-4">
                    <VInput v-model="item.name" label="Item Name" placeholder="Service or SKU" />
                  </div>
                  <div class="md:col-span-4">
                    <VInput v-model="item.description" label="Description" placeholder="Short scope note" />
                  </div>
                  <div class="md:col-span-2">
                    <VInput v-model="item.qty" label="Qty" type="number" />
                  </div>
                  <div class="md:col-span-2">
                    <VInput v-model="item.price" label="Price ($)" type="number" />
                  </div>
                </div>
                <div class="border-border/50 mt-3 flex items-center justify-between border-t pt-2.5 text-xs">
                  <span class="text-muted">
                    Line Total:
                    <strong class="font-mono-num text-foreground ml-1">
                      ${{ (Number(item.qty || 0) * Number(item.price || 0)).toLocaleString() }}
                    </strong>
                  </span>
                  <VButton
                    variant="ghost"
                    size="xs"
                    :disabled="draft.items.length <= 1"
                    @click="removeLineItem(idx)"
                  >
                    <Trash2 :size="13" /> Remove
                  </VButton>
                </div>
              </div>
            </div>
          </div>

          <div class="vexa-card p-5 sm:p-6">
            <VTextarea
              v-model="draft.notes"
              label="Payment Terms & Notes"
              :rows="3"
              placeholder="Bank transfer instructions or invoice notes..."
            />
          </div>
        </div>

        <!-- Right: Sticky Live Summary & Actions -->
        <div class="xl:col-span-4">
          <div class="vexa-card sticky top-20 space-y-5 p-5 sm:p-6">
            <div class="border-border/60 border-b pb-3.5">
              <h2 class="text-[15px] font-semibold tracking-tight">Invoice Summary</h2>
              <p class="text-muted mt-0.5 text-xs">Live calculation incl. 11% VAT</p>
            </div>

            <div class="space-y-2.5 text-[13px]">
              <div class="flex items-center justify-between">
                <span class="text-secondary">Invoice #</span>
                <span class="font-mono-num font-semibold">{{ nextInvoiceNumber }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-secondary">Items</span>
                <span class="font-mono-num font-medium">{{ draft.items.length }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-secondary">Subtotal</span>
                <span class="font-mono-num font-semibold">${{ draftSubtotal.toLocaleString() }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-secondary">Tax (11%)</span>
                <span class="font-mono-num font-semibold">${{ draftTax.toLocaleString() }}</span>
              </div>
              <div class="border-border flex items-center justify-between border-t pt-3 text-base font-bold">
                <span>Grand Total</span>
                <span class="font-mono-num text-primary">${{ draftTotal.toLocaleString() }}</span>
              </div>
            </div>

            <div class="space-y-2.5 pt-1">
              <VButton variant="primary" size="lg" block @click="saveInvoice('Sent')">
                <Send :size="15" /> Issue Invoice
              </VButton>
              <VButton variant="secondary" size="md" block @click="saveInvoice('Draft')">
                <FileText :size="14" /> Save as Draft
              </VButton>
              <VButton variant="ghost" size="sm" block @click="builderOpen = false"> Cancel </VButton>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Invoice Detail Preview -->
    <template v-else-if="selected">
      <div class="no-print vexa-no-print flex flex-wrap items-center justify-between gap-2">
        <VButton variant="secondary" size="sm" @click="selected = null">
          <ArrowLeft :size="14" /> Back to Invoices
        </VButton>
        <div class="flex items-center gap-2">
          <VButton
            v-if="selected.status !== 'Paid'"
            variant="secondary"
            size="sm"
            @click="markPaid(selected)"
          >
            <CheckCircle2 :size="14" /> Mark as Paid
          </VButton>
          <VButton variant="primary" size="sm" @click="printInvoice">
            <Printer :size="14" /> Print / Save PDF
          </VButton>
        </div>
      </div>

      <div class="vexa-card vexa-print-sheet space-y-6 p-4 sm:p-8">
        <div class="border-border flex flex-wrap justify-between gap-4 border-b pb-6">
          <div>
            <h2 class="text-primary text-xl font-bold tracking-tight">Vexa Studio</h2>
            <p class="text-secondary mt-1 text-xs">548 Market St, San Francisco, CA · Tax ID US-94-2188310</p>
            <p class="text-muted font-mono text-xs">billing@vexa.dev</p>
          </div>
          <div class="text-right">
            <p class="font-mono-num text-xl font-bold">{{ selected.id }}</p>
            <div class="mt-1.5 flex justify-end">
              <VBadge :variant="statusColor(selected.status)">{{ selected.status }}</VBadge>
            </div>
          </div>
        </div>

        <VDescriptionList
          :columns="3"
          :items="[
            { label: 'Billed To', value: `${selected.client} · ${selected.company}` },
            { label: 'Client Email', value: selected.clientEmail, mono: true, copyable: true },
            { label: 'Issued / Due Date', value: `${selected.issuedDate} → ${selected.dueDate}`, mono: true }
          ]"
        />

        <div class="border-border overflow-x-auto rounded-lg border">
          <table class="w-full text-left text-[13px]">
            <thead class="border-border bg-subtle text-muted border-b text-[11px] tracking-wider uppercase">
              <tr>
                <th class="px-4 py-3 font-semibold">Item</th>
                <th class="px-4 py-3 font-semibold">Description</th>
                <th class="px-4 py-3 text-right font-semibold">Qty</th>
                <th class="px-4 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody class="border-border divide-y">
              <tr v-for="item in selected.items" :key="item.name">
                <td class="px-4 py-3.5 font-semibold">{{ item.name }}</td>
                <td class="text-secondary px-4 py-3.5">{{ item.description }}</td>
                <td class="font-mono-num px-4 py-3.5 text-right">{{ item.qty }}</td>
                <td class="font-mono-num px-4 py-3.5 text-right font-semibold">
                  ${{ (item.qty * item.price).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="border-border flex justify-end border-t pt-4">
          <div class="w-full space-y-2 text-[13px] sm:w-64">
            <div class="flex justify-between">
              <span class="text-secondary">Total (incl. tax)</span>
              <span class="font-mono-num font-bold">${{ selected.total.toLocaleString() }}</span>
            </div>
            <div class="border-border flex justify-between border-t pt-2 text-sm">
              <span class="font-semibold">Balance Due</span>
              <span class="font-mono-num text-primary font-bold">
                ${{ selected.balance.toLocaleString() }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Invoice List + KPIs -->
    <template v-else>
      <VPageHeader
        title="Invoices & Billing Ledger"
        subtitle="Track receivables, generate tax-ready invoices with dynamic line items, and print PDFs"
      >
        <template #actions>
          <VButton variant="primary" size="sm" @click="builderOpen = true">
            <Plus :size="14" /> Create Invoice
          </VButton>
        </template>
      </VPageHeader>

      <div class="vexa-auto-grid gap-4">
        <VStatCard
          hero
          label="Total Billed"
          :value="`$${kpis.total.toLocaleString()}`"
          subtitle="All active invoices"
        >
          <template #icon><DollarSign :size="16" /></template>
        </VStatCard>
        <VStatCard
          label="Collected (Paid)"
          :value="`$${kpis.paid.toLocaleString()}`"
          tone="success"
          subtitle="Settled receivables"
        >
          <template #icon><CheckCircle2 :size="16" /></template>
        </VStatCard>
        <VStatCard
          label="Open Balance"
          :value="`$${kpis.pending.toLocaleString()}`"
          tone="info"
          subtitle="Sent & partial invoices"
        >
          <template #icon><Clock :size="16" /></template>
        </VStatCard>
        <VStatCard
          label="Overdue"
          :value="`$${kpis.overdue.toLocaleString()}`"
          tone="danger"
          subtitle="Requires follow-up"
        >
          <template #icon><AlertCircle :size="16" /></template>
        </VStatCard>
      </div>

      <div class="vexa-card overflow-hidden">
        <div class="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="w-full sm:w-64">
              <VSearchInput v-model="search" placeholder="Search invoice #, client, company..." />
            </div>
            <div class="w-40">
              <VSelect
                v-model="statusFilter"
                :options="['All', 'Paid', 'Sent', 'Partial', 'Overdue', 'Draft']"
              />
            </div>
          </div>
          <span
            class="font-mono-num bg-primary-soft text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          >
            {{ filtered.length }} invoices
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-[13px]">
            <thead
              class="border-border/80 bg-subtle/60 text-muted border-b text-[11px] tracking-wider uppercase"
            >
              <tr>
                <th class="px-4 py-3 font-semibold">Invoice</th>
                <th class="px-4 py-3 font-semibold">Client</th>
                <th class="px-4 py-3 font-semibold">Issued / Due</th>
                <th class="px-4 py-3 text-right font-semibold">Total</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody class="border-border divide-y">
              <tr v-for="inv in filtered" :key="inv.id" class="vexa-table-row">
                <td class="font-mono-num text-primary px-4 py-3.5 font-semibold">
                  {{ inv.id }}
                </td>
                <td class="px-4 py-3.5">
                  <p class="font-semibold">{{ inv.client }}</p>
                  <p class="text-muted text-xs">{{ inv.company }}</p>
                </td>
                <td class="font-mono-num text-secondary px-4 py-3.5 text-xs">
                  {{ inv.issuedDate }} → {{ inv.dueDate }}
                </td>
                <td class="font-mono-num px-4 py-3.5 text-right font-semibold">
                  ${{ inv.total.toLocaleString() }}
                </td>
                <td class="px-4 py-3.5">
                  <VBadge :variant="statusColor(inv.status)">{{ inv.status }}</VBadge>
                </td>
                <td class="px-4 py-3.5 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <VButton v-if="inv.status !== 'Paid'" variant="ghost" size="xs" @click="markPaid(inv)">
                      Mark Paid
                    </VButton>
                    <VButton variant="secondary" size="xs" @click="selected = inv">
                      <Eye :size="12" /> Preview
                    </VButton>
                  </div>
                </td>
              </tr>
              <tr v-if="filtered.length === 0">
                <td colspan="6">
                  <VEmptyState
                    title="No invoices found"
                    description="Adjust your search filter or create a new invoice."
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
