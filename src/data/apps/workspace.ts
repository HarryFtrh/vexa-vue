import type { KanbanColumn, ChatContact, EmailItem } from '../types';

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
        title: 'Finalize semantic CSS design tokens',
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
      { id: 'm5', sender: 'me', text: 'Sip, langsung gue sync ke design tokens.', time: 'Yesterday' }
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
    body: 'Hi team,\n\nAll Vexa minimalist design tokens, typography scales (Public Sans & JetBrains Mono), and light/dark/semi-dark contrast ratios are now finalized in src/styles/tokens.css.\n\nEvery chart, component, and theme preset now consumes the exact same semantic CSS variables.\n\nBest,\nRaka',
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
    preview: 'Build #482 completed in 18.4s with 0 warnings across all production chunks...',
    body: 'Deployment Summary:\n- Production bundle: Built cleanly (gzipped 48kB)\n- Typecheck & Unit Tests: 16/16 passed\n\nNo regressions detected.',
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
    preview: 'Introducing Vexa Dashboard v2.2 — enterprise SaaS admin template...',
    body: 'Introducing Vexa Dashboard — an enterprise-grade SaaS admin template with 48 reusable UI components and unified semantic design tokens.',
    folder: 'draft',
    labels: ['Private'],
    starred: false,
    read: true,
    time: 'Nov 24'
  }
];
