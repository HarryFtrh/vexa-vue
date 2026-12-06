import type { CalendarEvent, NotificationItem } from '../types';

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
    location: 'San Francisco, CA',
    description: 'Celebration dinner with the engineering team.'
  },
  {
    id: 'ev4',
    title: 'Family Weekend Trip',
    date: '2026-11-21',
    time: '08:00 AM',
    category: 'Family',
    location: 'New York, NY',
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
      'Full TypeScript source code',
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
