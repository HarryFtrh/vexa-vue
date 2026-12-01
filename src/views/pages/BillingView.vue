<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  BILLING_USAGE_METERS,
  INITIAL_BILLING_HISTORY,
  INITIAL_PAYMENT_CARDS,
  type BillingInvoice,
  type PaymentCard
} from '@vexa/mock-data';
import { exportToCsv } from '@vexa/sdk';
import {
  VBadge,
  VButton,
  VCard,
  VCheckbox,
  VDataTable,
  VDescriptionList,
  VInput,
  VModal,
  VPageHeader,
  VProgress,
  VSearchInput,
  VSelect,
  VStatCard,
  VSwitch
} from '@/components/ui';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Trash2
} from '@lucide/vue';

const router = useRouter();

const autoRenew = ref(true);
const addCardOpen = ref(false);
const searchQuery = ref('');
const statusFilter = ref('All');

const cards = ref<PaymentCard[]>(INITIAL_PAYMENT_CARDS.map((c) => ({ ...c })));

const newCard = ref({
  holder: '',
  number: '',
  expiry: '',
  cvc: '',
  brand: 'Visa' as PaymentCard['brand'],
  setDefault: true
});

const billingHistory = ref<BillingInvoice[]>(INITIAL_BILLING_HISTORY.map((i) => ({ ...i })));

const usageMeters = BILLING_USAGE_METERS;

const billingMeta = [
  { label: 'Billing Email', value: 'finance@vexa.dev', copyable: true },
  { label: 'Tax ID / NPWP', value: '09.421.882.4-011.000', mono: true, copyable: true },
  { label: 'Customer ID', value: 'cus_VEXA_992104', mono: true, copyable: true },
  { label: 'Billing Cycle', value: '1st of every month (UTC+7)' }
];

const invoiceCols = [
  { key: 'id', label: 'Invoice', sortable: true },
  { key: 'date', label: 'Billing Date', sortable: true },
  { key: 'description', label: 'Description' },
  { key: 'method', label: 'Method' },
  { key: 'amount', label: 'Amount', sortable: true, align: 'right' as const },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Receipt', align: 'right' as const }
];

const filteredInvoices = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return billingHistory.value.filter((inv) => {
    const matchStatus = statusFilter.value === 'All' || inv.status === statusFilter.value;
    const matchQuery =
      !q ||
      inv.id.toLowerCase().includes(q) ||
      inv.description.toLowerCase().includes(q) ||
      inv.date.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });
});

const setDefaultCard = (id: string) => {
  cards.value = cards.value.map((c) => ({ ...c, isDefault: c.id === id }));
  toast.success('Default payment method updated');
};

const removeCard = async (id: string) => {
  const target = cards.value.find((c) => c.id === id);
  if (!target) return;
  if (target.isDefault) {
    toast.warning('Cannot remove default card', {
      description: 'Set another card as default first.'
    });
    return;
  }
  const ok = await dialog.confirm({
    title: `Remove ${target.brand} •••• ${target.last4}?`,
    description: 'This card will be detached from your Stripe billing vault.',
    tone: 'danger',
    confirmText: 'Remove Card'
  });
  if (!ok) return;
  cards.value = cards.value.filter((c) => c.id !== id);
  toast.info(`Removed ${target.brand} •••• ${target.last4}`);
};

const saveNewCard = () => {
  const digits = newCard.value.number.replace(/\D/g, '');
  if (!newCard.value.holder.trim() || digits.length < 4) {
    toast.error('Please enter cardholder name and valid card digits');
    return;
  }
  const last4 = digits.slice(-4);
  if (newCard.value.setDefault) {
    cards.value = cards.value.map((c) => ({ ...c, isDefault: false }));
  }
  cards.value.unshift({
    id: `pm_${Date.now()}`,
    brand: newCard.value.brand,
    last4,
    expiry: newCard.value.expiry.trim() || '12/29',
    holder: newCard.value.holder.trim(),
    isDefault: newCard.value.setDefault
  });
  addCardOpen.value = false;
  newCard.value = { holder: '', number: '', expiry: '', cvc: '', brand: 'Visa', setDefault: true };
  toast.success('Payment method added', { description: `Card ending in ${last4} is ready for billing.` });
};

const exportHistory = () => {
  exportToCsv(
    'vexa-billing-history.csv',
    filteredInvoices.value.map((i) => ({
      Invoice: i.id,
      Date: i.date,
      Description: i.description,
      Method: i.method,
      AmountUSD: i.amount,
      Status: i.status
    }))
  );
  toast.success('Billing history exported as CSV');
};

const downloadReceipt = (inv: BillingInvoice) => {
  toast.info(`Opening print / PDF view for ${inv.id}`, {
    description: `${inv.description} · $${inv.amount}.00`
  });
  window.print();
};
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Billing & Usage"
      subtitle="Manage your subscription plan, metered SaaS quotas, payment methods, and tax receipts."
    >
      <template #actions>
        <VButton variant="secondary" size="sm" @click="router.push('/pages/pricing')">
          <ExternalLink :size="14" /> Compare Plans
        </VButton>
        <VButton variant="primary" size="sm" @click="addCardOpen = true">
          <Plus :size="14" /> Add Payment Method
        </VButton>
      </template>
    </VPageHeader>

    <!-- Bento Summary KPIs -->
    <div class="vexa-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <VStatCard
        label="Current Plan"
        value="$299/mo"
        delta="Enterprise"
        trend="up"
        subtitle="Billed monthly"
        hero
      />
      <VStatCard
        label="Next Invoice"
        value="Dec 01"
        delta="Auto-renew"
        trend="up"
        subtitle="Visa •••• 4242"
      />
      <VStatCard
        label="API Quota Used"
        value="84.2%"
        delta="842k req"
        trend="up"
        subtitle="1,000,000 req limit"
      />
      <VStatCard label="YTD Spend" value="$3,339" delta="11 paid" trend="up" subtitle="0 overdue invoices" />
    </div>

    <!-- Active Plan Hero + Billing Profile -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <VCard class="lg:col-span-7" padding="none">
        <div
          class="border-b p-5"
          style="
            border-color: var(--border-color);
            background: radial-gradient(circle at top right, var(--primary-soft), transparent 60%);
          "
        >
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center gap-2">
                <VBadge variant="primary" solid>
                  <Sparkles :size="11" class="mr-1 inline" /> Enterprise Plan
                </VBadge>
                <VBadge variant="success">SLA 99.99%</VBadge>
              </div>
              <h2 class="text-lg font-bold tracking-tight">Vexa Cloud Enterprise Workspace</h2>
              <p class="max-w-lg text-xs leading-relaxed" style="color: var(--text-secondary)">
                Includes unlimited PostgreSQL RLS tenants, SAML SSO, dedicated Jakarta region storage, and
                priority 24/7 engineering support.
              </p>
            </div>
            <div class="text-right">
              <div class="font-mono-num text-3xl font-bold tracking-tight">$299</div>
              <p class="text-[11px]" style="color: var(--text-muted)">per month · billed monthly</p>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
            <VSwitch
              v-model="autoRenew"
              label="Automatic renewal on 1st of month"
              @update:model-value="
                (v) =>
                  toast.info(v ? 'Auto-renewal enabled' : 'Auto-renewal paused', {
                    description: v
                      ? 'Your subscription will renew on Dec 01, 2026.'
                      : 'Workspace will downgrade at cycle end.'
                  })
              "
            />
            <div class="flex items-center gap-2">
              <VButton variant="secondary" size="sm" @click="router.push('/pages/pricing')">
                Change Plan
              </VButton>
              <VButton variant="ghost" size="sm" @click="toast.info('Enterprise add-on calculator opened')">
                Add Seats
              </VButton>
            </div>
          </div>
        </div>

        <div class="p-5">
          <div class="mb-2.5 flex items-center justify-between">
            <span class="text-xs font-semibold">Billing Entity &amp; Tax Metadata</span>
            <span class="flex items-center gap-1 text-[11px]" style="color: var(--success)">
              <ShieldCheck :size="13" /> Verified Tax Invoice (Faktur Pajak)
            </span>
          </div>
          <VDescriptionList :items="billingMeta" :columns="2" />
        </div>
      </VCard>

      <!-- Saved Payment Methods -->
      <VCard
        class="lg:col-span-5"
        title="Payment Methods"
        subtitle="Encrypted via Stripe PCI-DSS Level 1 vault"
      >
        <template #actions>
          <VButton variant="secondary" size="xs" @click="addCardOpen = true">
            <Plus :size="12" /> Add Card
          </VButton>
        </template>

        <div class="space-y-3">
          <div
            v-for="card in cards"
            :key="card.id"
            class="flex items-center justify-between gap-3 rounded-lg border p-3.5 transition"
            :style="{
              borderColor: card.isDefault ? 'var(--primary)' : 'var(--border-color)',
              backgroundColor: card.isDefault ? 'var(--primary-soft)' : 'var(--bg-subtle)'
            }"
          >
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex h-10 w-12 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-bold"
                style="background-color: var(--bg-card); border-color: var(--border-color)"
              >
                <CreditCard :size="15" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold">{{ card.brand }} •••• {{ card.last4 }}</span>
                  <VBadge v-if="card.isDefault" variant="primary">Default</VBadge>
                </div>
                <p class="truncate text-[11px]" style="color: var(--text-muted)">
                  {{ card.holder }} · Exp {{ card.expiry }}
                </p>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-1">
              <VButton v-if="!card.isDefault" variant="ghost" size="xs" @click="setDefaultCard(card.id)">
                Set Default
              </VButton>
              <VButton variant="ghost" size="xs" @click="removeCard(card.id)">
                <Trash2 :size="13" style="color: var(--danger)" />
              </VButton>
            </div>
          </div>

          <div
            class="flex items-start gap-2.5 rounded-lg border p-3 text-xs"
            style="border-color: var(--border-color); background-color: var(--bg-subtle)"
          >
            <CheckCircle2 :size="15" class="mt-0.5 shrink-0" style="color: var(--success)" />
            <p style="color: var(--text-secondary)">
              Automatic fallback billing is enabled. If your primary card fails, Vexa retries on your backup
              card before pausing webhooks.
            </p>
          </div>
        </div>
      </VCard>
    </div>

    <!-- Metered Usage Quotas -->
    <VCard
      title="Metered Usage &amp; Resource Quotas"
      subtitle="Usage for billing cycle Nov 01 – Nov 30, 2026"
    >
      <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div
          v-for="m in usageMeters"
          :key="m.label"
          class="space-y-2 rounded-lg border p-4"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold">{{ m.label }}</span>
            <span class="font-mono-num text-[11px] font-semibold" style="color: var(--text-secondary)">
              {{ m.detail }}
            </span>
          </div>
          <VProgress :value="m.value" :tone="m.tone" size="sm" />
          <p class="text-[11px]" style="color: var(--text-muted)">{{ m.note }}</p>
        </div>
      </div>
    </VCard>

    <!-- Billing History Table -->
    <VCard
      title="Billing History &amp; Receipts"
      subtitle="Download official PDF invoices or export ledger entries to CSV"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <div class="w-48">
            <VSearchInput v-model="searchQuery" placeholder="Search invoices..." />
          </div>
          <div class="w-36">
            <VSelect v-model="statusFilter" :options="['All', 'Paid', 'Scheduled']" />
          </div>
          <VButton variant="secondary" size="sm" @click="exportHistory">
            <Download :size="14" /> Export CSV
          </VButton>
        </div>
      </template>

      <VDataTable :columns="invoiceCols" :rows="filteredInvoices" column-toggle>
        <template #cell-id="{ value }">
          <span class="flex items-center gap-1.5 font-mono text-xs font-semibold">
            <Receipt :size="13" style="color: var(--primary)" /> {{ value }}
          </span>
        </template>
        <template #cell-amount="{ value }">
          <span class="font-mono-num font-semibold">${{ value }}.00</span>
        </template>
        <template #cell-status="{ value }">
          <VBadge :variant="value === 'Paid' ? 'success' : 'info'">{{ value }}</VBadge>
        </template>
        <template #cell-actions="{ row }">
          <VButton variant="ghost" size="xs" @click="downloadReceipt(row as BillingInvoice)">
            <Download :size="13" /> PDF
          </VButton>
        </template>
      </VDataTable>
    </VCard>

    <!-- Add Payment Card Modal -->
    <VModal v-model:open="addCardOpen" title="Add Payment Method">
      <div class="space-y-3.5">
        <VSelect v-model="newCard.brand" label="Card Network" :options="['Visa', 'Mastercard', 'Amex']" />
        <VInput v-model="newCard.holder" label="Cardholder Name" placeholder="PT Vexa Nusantara Digital" />
        <VInput v-model="newCard.number" label="Card Number" placeholder="4242 4242 4242 9012" />
        <div class="grid grid-cols-2 gap-3">
          <VInput v-model="newCard.expiry" label="Expiry (MM/YY)" placeholder="09/29" />
          <VInput v-model="newCard.cvc" label="CVC" type="password" placeholder="•••" />
        </div>
        <VCheckbox v-model="newCard.setDefault" label="Set as default billing method" />
      </div>
      <template #footer>
        <VButton variant="secondary" @click="addCardOpen = false">Cancel</VButton>
        <VButton variant="primary" @click="saveNewCard">Save Card</VButton>
      </template>
    </VModal>
  </div>
</template>
