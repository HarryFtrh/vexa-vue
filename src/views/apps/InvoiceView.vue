<script setup lang="ts">
import { computed, ref } from 'vue';
import { INITIAL_INVOICES, type InvoiceRecord } from '@/data';
import {
  VBadge,
  VButton,
  VDescriptionList,
  VDrawer,
  VEmptyState,
  VInput,
  VPageHeader,
  VSearchInput,
  VSelect,
  VStatCard
} from '@/components/ui';
import { toast } from '@/composables/useToast';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  Plus,
  Printer,
  Trash2
} from '@lucide/vue';

const invoices = ref<InvoiceRecord[]>(
  INITIAL_INVOICES.map((i) => ({ ...i, items: i.items.map((x) => ({ ...x })) }))
);
const search = ref('');
const statusFilter = ref('All');
const selected = ref<InvoiceRecord | null>(null);
const builderOpen = ref(false);

const draft = ref({
  client: '',
  company: '',
  clientEmail: '',
  dueDate: '2026-12-15',
  items: [{ name: 'Enterprise SaaS License', description: 'Annual workspace seat pack', qty: 1, price: 1200 }]
});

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
  toast.success(`${inv.id} marked as Paid`, { description: `${inv.company} settled in full.` });
};

const addLineItem = () => {
  draft.value.items.push({ name: '', description: '', qty: 1, price: 250 });
};

const removeLineItem = (idx: number) => {
  if (draft.value.items.length <= 1) return;
  draft.value.items.splice(idx, 1);
};

const createInvoice = () => {
  if (!draft.value.client.trim() || !draft.value.company.trim()) {
    toast.warning('Client & company name are required');
    return;
  }
  const nextNum = 5040 + invoices.value.length;
  const newInv: InvoiceRecord = {
    id: `#INV-${nextNum}`,
    client: draft.value.client.trim(),
    company: draft.value.company.trim(),
    clientEmail: draft.value.clientEmail.trim() || 'finance@client.io',
    issuedDate: '2026-11-29',
    dueDate: draft.value.dueDate || '2026-12-15',
    total: draftTotal.value,
    balance: draftTotal.value,
    status: 'Sent',
    items: draft.value.items.map((x) => ({
      name: x.name || 'Service Item',
      description: x.description || 'Workspace subscription',
      qty: Number(x.qty || 1),
      price: Number(x.price || 0)
    }))
  };
  invoices.value.unshift(newInv);
  builderOpen.value = false;
  draft.value = {
    client: '',
    company: '',
    clientEmail: '',
    dueDate: '2026-12-15',
    items: [
      { name: 'Enterprise SaaS License', description: 'Annual workspace seat pack', qty: 1, price: 1200 }
    ]
  };
  toast.success(`Invoice ${newInv.id} created`, {
    description: `Total $${newInv.total.toLocaleString()} (incl. 11% tax).`
  });
};

const printInvoice = () => window.print();
</script>

<template>
  <div class="vexa-page-enter space-y-5">
    <!-- Invoice Detail Preview -->
    <template v-if="selected">
      <div class="no-print flex flex-wrap items-center justify-between gap-2">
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

      <div class="vexa-card space-y-6 p-4 sm:p-8">
        <div
          class="flex flex-wrap justify-between gap-4 border-b pb-6"
          style="border-color: var(--border-color)"
        >
          <div>
            <h2 class="text-xl font-bold tracking-tight" style="color: var(--primary)">Vexa Studio</h2>
            <p class="mt-1 text-xs" style="color: var(--text-secondary)">
              548 Market St, San Francisco, CA · Tax ID US-94-2188310
            </p>
            <p class="font-mono text-xs" style="color: var(--text-muted)">billing@vexa.dev</p>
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

        <div class="overflow-x-auto rounded-lg border" style="border-color: var(--border-color)">
          <table class="w-full text-left text-xs">
            <thead
              class="border-b text-[11px] tracking-wider uppercase"
              style="
                border-color: var(--border-color);
                background: var(--bg-subtle);
                color: var(--text-muted);
              "
            >
              <tr>
                <th class="px-4 py-2.5 font-semibold">Item</th>
                <th class="px-4 py-2.5 font-semibold">Description</th>
                <th class="px-4 py-2.5 text-right font-semibold">Qty</th>
                <th class="px-4 py-2.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody class="divide-y" style="border-color: var(--border-color)">
              <tr v-for="item in selected.items" :key="item.name">
                <td class="px-4 py-3 font-semibold">{{ item.name }}</td>
                <td class="px-4 py-3" style="color: var(--text-secondary)">{{ item.description }}</td>
                <td class="font-mono-num px-4 py-3 text-right">{{ item.qty }}</td>
                <td class="font-mono-num px-4 py-3 text-right font-semibold">
                  ${{ (item.qty * item.price).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-end border-t pt-4" style="border-color: var(--border-color)">
          <div class="w-full space-y-2 text-xs sm:w-64">
            <div class="flex justify-between">
              <span style="color: var(--text-secondary)">Total (incl. tax)</span>
              <span class="font-mono-num font-bold">${{ selected.total.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between border-t pt-2 text-sm" style="border-color: var(--border-color)">
              <span class="font-semibold">Balance Due</span>
              <span class="font-mono-num font-bold" style="color: var(--primary)">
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

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <VStatCard
          hero
          label="Total Billed"
          :value="`$${kpis.total.toLocaleString()}`"
          subtitle="All active invoices"
        >
          <template #icon><DollarSign :size="15" /></template>
        </VStatCard>
        <VStatCard
          label="Collected (Paid)"
          :value="`$${kpis.paid.toLocaleString()}`"
          tone="success"
          subtitle="Settled receivables"
        >
          <template #icon><CheckCircle2 :size="15" /></template>
        </VStatCard>
        <VStatCard
          label="Open Balance"
          :value="`$${kpis.pending.toLocaleString()}`"
          tone="info"
          subtitle="Sent & partial invoices"
        >
          <template #icon><Clock :size="15" /></template>
        </VStatCard>
        <VStatCard
          label="Overdue"
          :value="`$${kpis.overdue.toLocaleString()}`"
          tone="danger"
          subtitle="Requires follow-up"
        >
          <template #icon><AlertCircle :size="15" /></template>
        </VStatCard>
      </div>

      <div class="vexa-card overflow-hidden">
        <div
          class="flex flex-wrap items-center justify-between gap-3 border-b p-4"
          style="border-color: var(--border-color)"
        >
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
          <span class="font-mono-num text-xs" style="color: var(--text-muted)">
            {{ filtered.length }} invoices
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead
              class="border-b text-[11px] tracking-wider uppercase"
              style="
                border-color: var(--border-color);
                background: var(--bg-subtle);
                color: var(--text-muted);
              "
            >
              <tr>
                <th class="px-4 py-2.5 font-semibold">Invoice</th>
                <th class="px-4 py-2.5 font-semibold">Client</th>
                <th class="px-4 py-2.5 font-semibold">Issued / Due</th>
                <th class="px-4 py-2.5 text-right font-semibold">Total</th>
                <th class="px-4 py-2.5 font-semibold">Status</th>
                <th class="px-4 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y" style="border-color: var(--border-color)">
              <tr v-for="inv in filtered" :key="inv.id">
                <td class="font-mono-num px-4 py-3 font-semibold" style="color: var(--primary)">
                  {{ inv.id }}
                </td>
                <td class="px-4 py-3">
                  <p class="font-semibold">{{ inv.client }}</p>
                  <p class="text-[11px]" style="color: var(--text-muted)">{{ inv.company }}</p>
                </td>
                <td class="font-mono-num px-4 py-3" style="color: var(--text-secondary)">
                  {{ inv.issuedDate }} → {{ inv.dueDate }}
                </td>
                <td class="font-mono-num px-4 py-3 text-right font-semibold">
                  ${{ inv.total.toLocaleString() }}
                </td>
                <td class="px-4 py-3">
                  <VBadge :variant="statusColor(inv.status)">{{ inv.status }}</VBadge>
                </td>
                <td class="px-4 py-3 text-right">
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

    <!-- Invoice Builder Drawer -->
    <VDrawer
      v-model:open="builderOpen"
      title="Create New Invoice"
      description="Add dynamic line items with automatic 11% tax calculation"
      size="lg"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <VInput v-model="draft.client" label="Client Name" placeholder="Nadia Putri" required />
          <VInput v-model="draft.company" label="Company" placeholder="PT Nusantara Tech" required />
          <VInput
            v-model="draft.clientEmail"
            label="Billing Email"
            type="email"
            placeholder="finance@nusantara.id"
          />
          <VInput v-model="draft.dueDate" label="Due Date" placeholder="2026-12-15" />
        </div>

        <div class="space-y-2.5 border-t pt-4" style="border-color: var(--border-color)">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-semibold">Line Items</h4>
            <VButton variant="secondary" size="xs" @click="addLineItem">
              <Plus :size="12" /> Add Row
            </VButton>
          </div>
          <div
            v-for="(item, idx) in draft.items"
            :key="idx"
            class="grid grid-cols-1 items-end gap-2 rounded-lg border p-2.5 sm:grid-cols-12"
            style="border-color: var(--border-color); background: var(--bg-subtle)"
          >
            <div class="sm:col-span-5">
              <VInput v-model="item.name" label="Item" placeholder="Service or SKU" />
            </div>
            <div class="sm:col-span-2">
              <VInput v-model="item.qty" label="Qty" type="number" />
            </div>
            <div class="sm:col-span-4">
              <VInput v-model="item.price" label="Unit Price ($)" type="number" />
            </div>
            <div class="flex justify-end pb-1 sm:col-span-1">
              <VButton
                variant="ghost"
                size="xs"
                :disabled="draft.items.length <= 1"
                @click="removeLineItem(idx)"
              >
                <Trash2 :size="13" />
              </VButton>
            </div>
          </div>
        </div>

        <div
          class="space-y-1.5 rounded-lg border p-4 text-xs"
          style="border-color: var(--border-color); background: var(--bg-subtle)"
        >
          <div class="flex justify-between">
            <span style="color: var(--text-secondary)">Subtotal</span>
            <span class="font-mono-num font-semibold">${{ draftSubtotal.toLocaleString() }}</span>
          </div>
          <div class="flex justify-between">
            <span style="color: var(--text-secondary)">Tax (11%)</span>
            <span class="font-mono-num font-semibold">${{ draftTax.toLocaleString() }}</span>
          </div>
          <div
            class="flex justify-between border-t pt-2 text-sm font-bold"
            style="border-color: var(--border-color)"
          >
            <span>Grand Total</span>
            <span class="font-mono-num" style="color: var(--primary)"
              >${{ draftTotal.toLocaleString() }}</span
            >
          </div>
        </div>
      </div>

      <template #footer>
        <VButton variant="secondary" @click="builderOpen = false">Cancel</VButton>
        <VButton variant="primary" @click="createInvoice">Issue Invoice</VButton>
      </template>
    </VDrawer>
  </div>
</template>
