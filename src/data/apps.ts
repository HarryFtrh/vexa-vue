import type {
  UserRecord,
  InvoiceRecord,
  KanbanColumn,
  ChatContact,
  EmailItem,
  CalendarEvent,
  NotificationItem
} from './types';

export const INITIAL_USERS: UserRecord[] = [
  {
    id: 'u1',
    name: 'Raka Pratama',
    username: '@rakapratama',
    email: 'raka@vexa.dev',
    role: 'Admin',
    plan: 'Enterprise',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#2563eb',
    initials: 'RP',
    country: 'Indonesia',
    joinedAt: '2025-02-14'
  },
  {
    id: 'u2',
    name: 'Dina Kusuma',
    username: '@dinakusuma',
    email: 'dina@vexa.dev',
    role: 'Editor',
    plan: 'Team',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#28c76f',
    initials: 'DK',
    country: 'Indonesia',
    joinedAt: '2025-04-02'
  },
  {
    id: 'u3',
    name: 'Budi Santoso',
    username: '@budisantoso',
    email: 'budi@nusantara.io',
    role: 'Author',
    plan: 'Company',
    billing: 'Manual - Paypal',
    status: 'Pending',
    avatarBg: '#ff9f43',
    initials: 'BS',
    country: 'Singapore',
    joinedAt: '2025-06-19'
  },
  {
    id: 'u4',
    name: 'Siti Rahma',
    username: '@sitirahma',
    email: 'siti@finflow.id',
    role: 'Maintainer',
    plan: 'Enterprise',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#00bad1',
    initials: 'SR',
    country: 'Indonesia',
    joinedAt: '2025-08-11'
  },
  {
    id: 'u5',
    name: 'Andi Wijaya',
    username: '@andiwijaya',
    email: 'andi@garudacloud.com',
    role: 'Subscriber',
    plan: 'Basic',
    billing: 'Manual - Cash',
    status: 'Inactive',
    avatarBg: '#ff4c51',
    initials: 'AW',
    country: 'Malaysia',
    joinedAt: '2025-09-25'
  },
  {
    id: 'u6',
    name: 'Clara Wijaya',
    username: '@claraw',
    email: 'clara@designlab.co',
    role: 'Editor',
    plan: 'Team',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#4f46e5',
    initials: 'CW',
    country: 'Australia',
    joinedAt: '2025-11-03'
  },
  {
    id: 'u7',
    name: 'Fajar Nugroho',
    username: '@fajarnugroho',
    email: 'fajar@codebase.id',
    role: 'Admin',
    plan: 'Enterprise',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#0d9394',
    initials: 'FN',
    country: 'Indonesia',
    joinedAt: '2026-01-12'
  },
  {
    id: 'u8',
    name: 'Nadia Larasati',
    username: '@nadial',
    email: 'nadia@studio.id',
    role: 'Author',
    plan: 'Company',
    billing: 'Manual - Paypal',
    status: 'Pending',
    avatarBg: '#eb3d63',
    initials: 'NL',
    country: 'Japan',
    joinedAt: '2026-03-08'
  },
  {
    id: 'u9',
    name: 'Dimas Saputra',
    username: '@dimass',
    email: 'dimas@orbit.dev',
    role: 'Maintainer',
    plan: 'Team',
    billing: 'Auto Debit',
    status: 'Active',
    avatarBg: '#2092ec',
    initials: 'DS',
    country: 'United States',
    joinedAt: '2026-05-22'
  },
  {
    id: 'u10',
    name: 'Alya Putri',
    username: '@alyaputri',
    email: 'alya@creative.id',
    role: 'Subscriber',
    plan: 'Basic',
    billing: 'Manual - Cash',
    status: 'Inactive',
    avatarBg: '#10b981',
    initials: 'AP',
    country: 'Indonesia',
    joinedAt: '2026-07-30'
  }
];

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
    company: 'Nusantara Tech',
    total: 5219,
    balance: 1200,
    issuedDate: '2026-11-15',
    dueDate: '2026-12-01',
    status: 'Partial',
    items: [
      {
        name: 'Frontend Architecture Audit',
        description: 'Monorepo migration & performance review',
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
    company: 'Kopi Nusantara',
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

export const INITIAL_KANBAN: KanbanColumn[] = [
  {
    id: 'todo',
    title: 'In Progress',
    tasks: [
      {
        id: 'k1',
        title: 'Research FAQ page structure & UX flows',
        tag: 'UX',
        tagColor: 'success',
        dueDate: '30 Nov',
        comments: 12,
        attachments: 4,
        assignees: ['RP', 'DK'],
        description:
          'Collect common enterprise admin dashboard questions and organize searchable accordion categories.'
      },
      {
        id: 'k2',
        title: 'Build shared SVG chart primitives',
        tag: 'Charts',
        tagColor: 'primary',
        dueDate: '02 Dec',
        comments: 8,
        attachments: 2,
        assignees: ['BS'],
        description: 'Create responsive bar, sparkline, and radial gauge charts using shared design tokens.'
      }
    ]
  },
  {
    id: 'review',
    title: 'In Review',
    tasks: [
      {
        id: 'k3',
        title: 'Review Vue 3 & Svelte 5 theme customizer parity',
        tag: 'Code Review',
        tagColor: 'info',
        dueDate: '01 Dec',
        comments: 15,
        attachments: 3,
        assignees: ['SR', 'FN'],
        description:
          'Verify Light, Dark, Semi-Dark, RTL, and Bordered skins persist identically across both apps.'
      },
      {
        id: 'k4',
        title: 'Audit keyboard navigation & ARIA roles',
        tag: 'Security',
        tagColor: 'danger',
        dueDate: '04 Dec',
        comments: 6,
        attachments: 1,
        assignees: ['CW'],
        description: 'Ensure modals, command palette, and dropdown menus support full keyboard focus traps.'
      }
    ]
  },
  {
    id: 'done',
    title: 'Done',
    tasks: [
      {
        id: 'k5',
        title: 'Setup monorepo workspaces & @vexa/tokens',
        tag: 'App',
        tagColor: 'warning',
        dueDate: '28 Nov',
        comments: 9,
        attachments: 5,
        assignees: ['RP', 'DS'],
        description:
          'Configure npm workspaces with shared CSS custom properties and TypeScript mock datasets.'
      }
    ]
  }
];

export const INITIAL_CHATS: ChatContact[] = [
  {
    id: 'c1',
    name: 'Dina Kusuma',
    role: 'Frontend Architect',
    initials: 'DK',
    avatarBg: '#2563eb',
    status: 'online',
    unread: 2,
    lastTime: '10:24 AM',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Hey! Udah cek layout Svelte 5 & Vue 3 yang baru?',
        time: '10:20 AM'
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Udah dong, shared tokens-nya mulus banget pas switch dark mode!',
        time: '10:22 AM'
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Mantap! Jangan lupa tambahin preset warna Ocean Teal sama Rose ya.',
        time: '10:24 AM'
      }
    ]
  },
  {
    id: 'c2',
    name: 'Raka Pratama',
    role: 'Product Designer',
    initials: 'RP',
    avatarBg: '#28c76f',
    status: 'busy',
    unread: 0,
    lastTime: 'Yesterday',
    messages: [
      {
        id: 'm4',
        sender: 'them',
        text: 'Design tokens untuk elevation card sudah final di Figma.',
        time: 'Yesterday'
      },
      { id: 'm5', sender: 'me', text: 'Sip, langsung gue sync ke packages/tokens.', time: 'Yesterday' }
    ]
  },
  {
    id: 'c3',
    name: 'Siti Rahma',
    role: 'Engineering Manager',
    initials: 'SR',
    avatarBg: '#00bad1',
    status: 'away',
    unread: 1,
    lastTime: 'Nov 26',
    messages: [
      { id: 'm6', sender: 'them', text: 'Bisa demo versi Analytics & Kanban besok pagi?', time: 'Nov 26' }
    ]
  },
  {
    id: 'c4',
    name: 'Fajar Nugroho',
    role: 'QA Engineer',
    initials: 'FN',
    avatarBg: '#ff9f43',
    status: 'offline',
    unread: 0,
    lastTime: 'Nov 24',
    messages: [
      { id: 'm7', sender: 'them', text: 'Semua test responsive sidebar & RTL aman!', time: 'Nov 24' }
    ]
  }
];

export const INITIAL_EMAILS: EmailItem[] = [
  {
    id: 'e1',
    from: 'Raka Pratama',
    email: 'raka@vexa.dev',
    initials: 'RP',
    avatarBg: '#2563eb',
    subject: 'Vexa Dashboard v2.0 Design Handoff Ready',
    preview: 'Hi team, all Vexa minimalist tokens, icons, and dark mode contrast ratios are finalized...',
    body: 'Hi team,\n\nAll Vexa minimalist design tokens, typography scales (Plus Jakarta Sans & JetBrains Mono), and light/dark/semi-dark contrast ratios are now finalized in @vexa/tokens.\n\nBoth Vue 3 and SvelteKit apps consume the exact same CSS variables and preset switcher.\n\nBest,\nRaka',
    folder: 'inbox',
    labels: ['Company', 'Important'],
    starred: true,
    read: false,
    time: '10:15 AM'
  },
  {
    id: 'e2',
    from: 'Nadia Larasati',
    email: 'nadia@studio.id',
    initials: 'NL',
    avatarBg: '#eb3d63',
    subject: 'Invoice #INV-5036 Payment Confirmation',
    preview: 'Thank you for your prompt payment. Your Enterprise license is now active...',
    body: 'Hello,\n\nThank you for your payment of $3,428.00 for Invoice #INV-5036. Your multi-framework Enterprise license is active immediately.\n\nRegards,\nBilling Team',
    folder: 'inbox',
    labels: ['Personal'],
    starred: false,
    read: true,
    time: '09:05 AM'
  },
  {
    id: 'e3',
    from: 'Garuda Cloud',
    email: 'alerts@garudacloud.com',
    initials: 'GC',
    avatarBg: '#00bad1',
    subject: 'Production Deployment Succeeded (Vue & Svelte)',
    preview: 'Build #482 completed in 18.4s with 0 warnings across both workspace packages...',
    body: 'Deployment Summary:\n- @vexa/vue: Built cleanly (gzipped 48kB)\n- @vexa/svelte: Built cleanly (SSR + static adapter ready)\n\nNo regressions detected.',
    folder: 'inbox',
    labels: ['Company'],
    starred: true,
    read: true,
    time: 'Yesterday'
  },
  {
    id: 'e4',
    from: 'Me (Harry)',
    email: 'harry@vexa.dev',
    initials: 'HA',
    avatarBg: '#28c76f',
    subject: 'Re: Sprint Planning Q4 Roadmap',
    preview: 'Agreed! Let us ship the full suite including Kanban, Chat, Email, and Calendar...',
    body: 'Agreed! Let us ship the full suite including Kanban, Chat, Email, Calendar, Invoice, and User Management in the first milestone.',
    folder: 'sent',
    labels: ['Company'],
    starred: false,
    read: true,
    time: 'Nov 25'
  },
  {
    id: 'e5',
    from: 'Draft',
    email: 'harry@vexa.dev',
    initials: 'DR',
    avatarBg: '#ff9f43',
    subject: 'Release Notes v1.0 Announcement',
    preview: 'Introducing Vexa Dashboard — a dual-framework monorepo for Vue 3 and Svelte 5...',
    body: 'Introducing Vexa Dashboard — a dual-framework monorepo for Vue 3 and SvelteKit (Svelte 5) sharing unified design tokens.',
    folder: 'draft',
    labels: ['Private'],
    starred: false,
    read: true,
    time: 'Nov 24'
  }
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'ev1',
    title: 'Design System Review',
    date: '2026-11-28',
    time: '10:00 AM',
    category: 'Business',
    location: 'Google Meet',
    description: 'Review Vue & Svelte component parity.'
  },
  {
    id: 'ev2',
    title: 'Sprint Demo & Release',
    date: '2026-11-30',
    time: '02:00 PM',
    category: 'Business',
    location: 'Main Room',
    description: 'Live walkthrough of Vexa v1.0.'
  },
  {
    id: 'ev3',
    title: 'Team Dinner',
    date: '2026-11-29',
    time: '07:30 PM',
    category: 'Personal',
    location: 'Senopati, Jakarta',
    description: 'Celebration dinner with the engineering team.'
  },
  {
    id: 'ev4',
    title: 'Family Weekend Trip',
    date: '2026-11-21',
    time: '08:00 AM',
    category: 'Family',
    location: 'Bandung',
    description: 'Weekend getaway.'
  },
  {
    id: 'ev5',
    title: 'Client Onboarding: FinFlow',
    date: '2026-11-18',
    time: '11:00 AM',
    category: 'Business',
    location: 'Zoom',
    description: 'Setup enterprise dashboard workspace.'
  },
  {
    id: 'ev6',
    title: 'National Holiday',
    date: '2026-11-10',
    time: 'All Day',
    category: 'Holiday',
    description: 'Public holiday.'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Congratulation Harry! 🎉',
    subtitle: 'Won the monthly best seller gold badge',
    time: '1h ago',
    read: false,
    initials: 'HA',
    color: 'primary'
  },
  {
    id: 'n2',
    title: 'New message from Dina',
    subtitle: 'Asked about Ocean Teal preset tokens',
    time: '2h ago',
    read: false,
    initials: 'DK',
    color: 'info'
  },
  {
    id: 'n3',
    title: 'Invoice #INV-5036 paid',
    subtitle: 'Vexa Digital Studio paid $3,428.00',
    time: '5h ago',
    read: true,
    initials: 'RP',
    color: 'success'
  },
  {
    id: 'n4',
    title: 'Server CPU usage high',
    subtitle: 'Build runner reached 88% utilization',
    time: '1d ago',
    read: true,
    initials: 'SV',
    color: 'warning'
  }
];

export const PRICING_PLANS = [
  {
    name: 'Basic',
    subtitle: 'A simple start for everyone',
    monthly: 0,
    yearly: 0,
    popular: false,
    features: [
      '100 responses a month',
      'Unlimited forms and surveys',
      'Unlimited fields',
      'Basic form creation tools',
      'Up to 2 subdomains'
    ]
  },
  {
    name: 'Standard',
    subtitle: 'For small to medium businesses',
    monthly: 49,
    yearly: 39,
    popular: true,
    features: [
      'Unlimited responses',
      'Unlimited forms and surveys',
      'Vue 3 + SvelteKit monorepo',
      'Custom design tokens & themes',
      'Priority email support'
    ]
  },
  {
    name: 'Enterprise',
    subtitle: 'Solution for big organizations',
    monthly: 99,
    yearly: 79,
    popular: false,
    features: [
      'PayPal & Stripe integration',
      'Dedicated architecture support',
      'SSO & Role-based access control',
      'White-label commercial rights',
      '24/7 SLA & custom integrations'
    ]
  }
];
