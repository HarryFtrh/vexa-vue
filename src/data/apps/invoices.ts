import type { InvoiceRecord } from '../types';

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'INV-5036',
    client: 'Raka Pratama',
    clientEmail: 'raka@vexa.dev',
    company: 'Vexa Digital Studio',
    total: 3428,
    balance: 0,
    issuedDate: '2026-11-12',
    dueDate: '2026-11-26',
    status: 'Paid',
    items: [
      {
        name: 'Vexa Enterprise Admin License',
        description: 'Extended multi-framework license (Vue 3 + SvelteKit)',
        qty: 1,
        price: 2400
      },
      {
        name: 'Custom Design Tokens Setup',
        description: 'Brand palette & dark mode tokens',
        qty: 1,
        price: 1028
      }
    ]
  },
  {
    id: 'INV-5035',
    client: 'Dina Kusuma',
    clientEmail: 'dina@nusantara.io',
    company: 'Northstar Tech',
    total: 5219,
    balance: 1200,
    issuedDate: '2026-11-15',
    dueDate: '2026-12-01',
    status: 'Partial',
    items: [
      {
        name: 'Frontend Architecture Audit',
        description: 'Design system audit & performance review',
        qty: 1,
        price: 3219
      },
      { name: 'Component Library Sprint', description: '20+ accessible UI primitives', qty: 1, price: 2000 }
    ]
  },
  {
    id: 'INV-5034',
    client: 'Budi Santoso',
    clientEmail: 'budi@kopi.id',
    company: 'Solstice Roasters',
    total: 1850,
    balance: 1850,
    issuedDate: '2026-11-18',
    dueDate: '2026-12-05',
    status: 'Sent',
    items: [
      { name: 'POS Dashboard UI', description: 'Analytics & real-time order board', qty: 1, price: 1850 }
    ]
  },
  {
    id: 'INV-5033',
    client: 'Siti Rahma',
    clientEmail: 'siti@finflow.id',
    company: 'FinFlow Indonesia',
    total: 4120,
    balance: 4120,
    issuedDate: '2026-10-20',
    dueDate: '2026-11-05',
    status: 'Overdue',
    items: [
      { name: 'Fintech Reporting Suite', description: 'Charts, CSV export & audit logs', qty: 1, price: 4120 }
    ]
  },
  {
    id: 'INV-5032',
    client: 'Andi Wijaya',
    clientEmail: 'andi@garudacloud.com',
    company: 'Garuda Cloud',
    total: 2790,
    balance: 2790,
    issuedDate: '2026-11-22',
    dueDate: '2026-12-10',
    status: 'Draft',
    items: [
      {
        name: 'Cloud Console Redesign',
        description: 'Dark-first infrastructure dashboard',
        qty: 1,
        price: 2790
      }
    ]
  }
];
