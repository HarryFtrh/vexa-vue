export const UI_SHOWCASE_GALLERY = [
  {
    id: 'studio-desk',
    src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    alt: 'Minimalist studio office',
    title: 'San Francisco HQ Studio',
    category: 'Workspace',
    dimensions: '1600 × 1067',
    caption: 'Open-plan engineering studio with natural daylight.'
  },
  {
    id: 'product-hardware',
    src: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    alt: 'Laptop workstation',
    title: 'MacBook Pro Desk Setup',
    category: 'Hardware',
    dimensions: '1600 × 1067',
    caption: 'Primary development workstation used for Vexa Dashboard.'
  },
  {
    id: 'architecture',
    src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    alt: 'Modern glass building',
    title: 'SCBD Tower Facade',
    category: 'Architecture',
    dimensions: '1600 × 1067',
    caption: 'Clean geometric facade inspiring our surface grid.'
  },
  {
    id: 'data-center',
    src: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    alt: 'Server infrastructure',
    title: 'Edge Cluster Rack',
    category: 'Infrastructure',
    dimensions: '1600 × 1067',
    caption: 'Multi-region edge infrastructure hosting static SPA assets.'
  },
  {
    id: 'design-sprint',
    src: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80',
    alt: 'UI design wireframes',
    title: 'Design System Sprint',
    category: 'Design',
    dimensions: '1600 × 1067',
    caption: 'Component token audit and wireframe review session.'
  },
  {
    id: 'team-collab',
    src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    alt: 'Engineering team collaboration',
    title: 'Product Engineering Sync',
    category: 'Team',
    dimensions: '1600 × 1067',
    caption: 'Cross-functional frontend and backend architecture review.'
  }
];

export const UI_SHOWCASE_TIMELINE = [
  {
    id: 'tl-1',
    title: 'UI layers organized',
    description: '48 components split cleanly into primitives, navigation, overlays, widgets, and shells.',
    time: '2m ago',
    tone: 'success' as const,
    badge: 'Clean'
  },
  {
    id: 'tl-2',
    title: 'Dependencies pinned to semver',
    description: 'Zero latest wildcards remain across root, Vue, and Svelte workspaces.',
    time: '18m ago',
    tone: 'primary' as const,
    badge: 'Safe'
  },
  {
    id: 'tl-3',
    title: 'VImageGallery & VProgress upgraded',
    description: 'Added fullscreen Lightbox, circular rings, indeterminate & multi-segment bars.',
    time: '1h ago',
    tone: 'info' as const
  }
];

export const UI_SHOWCASE_META = [
  { label: 'Architecture', value: '5 UI Layers' },
  { label: 'Frameworks', value: 'Vue 3 + Svelte 5' },
  { label: 'Default Font', value: 'Public Sans' },
  { label: 'Bundle Guard', value: '< 500 kB / chunk' }
];

export const UI_SHOWCASE_ACCORDION = [
  {
    id: 'acc-1',
    title: 'Primitives vs Composite Widgets',
    content:
      'Atomic primitives live in components/ui/primitives/ while heavy data widgets live in components/ui/widgets/. Both remain exported from components/ui.'
  },
  {
    id: 'acc-2',
    title: 'Why pin dependency semver ranges?',
    content:
      'Pinning caret ranges prevents unexpected major-version jumps (e.g. Vite 8 → Vite 10) from causing ERESOLVE peer-dependency conflicts.'
  }
];

export type ShowcaseServiceRow = {
  id: string;
  name: string;
  region: string;
  latency: number;
  status: string;
};

export const UI_SHOWCASE_TABLE_ROWS: ShowcaseServiceRow[] = [
  { id: '1', name: 'vexa-auth', region: 'ap-southeast-3', latency: 12, status: 'Healthy' },
  { id: '2', name: 'vexa-queue', region: 'ap-southeast-3', latency: 18, status: 'Healthy' },
  { id: '3', name: 'vexa-billing', region: 'ap-southeast-1', latency: 29, status: 'Degraded' }
];
