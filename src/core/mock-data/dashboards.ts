import type { StatMetric } from './types';

export const ANALYTICS_DATA = {
  ranges: {
    '7D': {
      kpis: [
        {
          label: 'Gross Revenue',
          value: '$48,920',
          delta: '+14.2%',
          positive: true,
          sub: 'vs prev 7 days',
          spark: 'M0 24 L18 20 L36 22 L54 14 L72 16 L90 8 L108 4'
        },
        {
          label: 'Active Workspaces',
          value: '3,842',
          delta: '+8.6%',
          positive: true,
          sub: '412 new signups',
          spark: 'M0 22 L18 19 L36 17 L54 15 L72 12 L90 10 L108 6'
        },
        {
          label: 'Net Retention',
          value: '118.4%',
          delta: '+2.1%',
          positive: true,
          sub: 'Enterprise cohort',
          spark: 'M0 18 L18 17 L36 15 L54 16 L72 11 L90 9 L108 7'
        },
        {
          label: 'API P95 Latency',
          value: '42 ms',
          delta: '-6.4%',
          positive: true,
          sub: '99.98% uptime',
          spark: 'M0 10 L18 14 L36 12 L54 16 L72 18 L90 21 L108 24'
        }
      ],
      series: [
        { label: 'Mon', visits: 48, conversions: 28, amount: '$5,420' },
        { label: 'Tue', visits: 64, conversions: 39, amount: '$7,180' },
        { label: 'Wed', visits: 58, conversions: 34, amount: '$6,390' },
        { label: 'Thu', visits: 76, conversions: 48, amount: '$8,910' },
        { label: 'Fri', visits: 92, conversions: 61, amount: '$10,840' },
        { label: 'Sat', visits: 54, conversions: 31, amount: '$5,210' },
        { label: 'Sun', visits: 62, conversions: 36, amount: '$4,970' }
      ]
    },
    '30D': {
      kpis: [
        {
          label: 'Gross Revenue',
          value: '$194,650',
          delta: '+21.8%',
          positive: true,
          sub: 'vs prev 30 days',
          spark: 'M0 26 L18 22 L36 18 L54 20 L72 11 L90 9 L108 3'
        },
        {
          label: 'Active Workspaces',
          value: '14,290',
          delta: '+12.4%',
          positive: true,
          sub: '1,640 new signups',
          spark: 'M0 24 L18 21 L36 16 L54 14 L72 10 L90 7 L108 4'
        },
        {
          label: 'Net Retention',
          value: '121.0%',
          delta: '+3.4%',
          positive: true,
          sub: 'Enterprise cohort',
          spark: 'M0 20 L18 18 L36 15 L54 12 L72 10 L90 8 L108 5'
        },
        {
          label: 'API P95 Latency',
          value: '39 ms',
          delta: '-11.2%',
          positive: true,
          sub: '99.99% uptime',
          spark: 'M0 8 L18 11 L36 13 L54 15 L72 19 L90 22 L108 25'
        }
      ],
      series: [
        { label: 'W1', visits: 62, conversions: 38, amount: '$41,200' },
        { label: 'W2', visits: 74, conversions: 46, amount: '$47,800' },
        { label: 'W3', visits: 68, conversions: 44, amount: '$45,150' },
        { label: 'W4', visits: 94, conversions: 64, amount: '$60,500' }
      ]
    },
    '90D': {
      kpis: [
        {
          label: 'Gross Revenue',
          value: '$582,400',
          delta: '+31.5%',
          positive: true,
          sub: 'Q4 run-rate',
          spark: 'M0 27 L18 23 L36 19 L54 15 L72 12 L90 6 L108 2'
        },
        {
          label: 'Active Workspaces',
          value: '38,910',
          delta: '+24.1%',
          positive: true,
          sub: '4,890 new signups',
          spark: 'M0 26 L18 22 L36 17 L54 13 L72 9 L90 6 L108 3'
        },
        {
          label: 'Net Retention',
          value: '124.2%',
          delta: '+4.8%',
          positive: true,
          sub: 'Enterprise cohort',
          spark: 'M0 22 L18 19 L36 16 L54 13 L72 10 L90 7 L108 4'
        },
        {
          label: 'API P95 Latency',
          value: '37 ms',
          delta: '-14.0%',
          positive: true,
          sub: '99.99% uptime',
          spark: 'M0 6 L18 10 L36 14 L54 16 L72 20 L90 23 L108 26'
        }
      ],
      series: [
        { label: 'Sep', visits: 66, conversions: 42, amount: '$172,400' },
        { label: 'Oct', visits: 81, conversions: 54, amount: '$196,800' },
        { label: 'Nov', visits: 96, conversions: 68, amount: '$213,200' }
      ]
    }
  },
  channels: [
    { name: 'Organic Search', share: 42, value: '18,420', delta: '+16.4%' },
    { name: 'Direct & Product-Led', share: 29, value: '12,710', delta: '+9.2%' },
    { name: 'Developer Referrals', share: 18, value: '7,890', delta: '+24.1%' },
    { name: 'Partner Integrations', share: 11, value: '4,820', delta: '+4.8%' }
  ],
  regions: [
    {
      country: 'United States',
      code: 'US',
      volume: '$84,200',
      share: '43%',
      delta: '+18.2%',
      positive: true
    },
    { country: 'Indonesia', code: 'ID', volume: '$46,850', share: '24%', delta: '+27.4%', positive: true },
    { country: 'Singapore', code: 'SG', volume: '$24,100', share: '12%', delta: '+11.6%', positive: true },
    { country: 'Germany', code: 'DE', volume: '$19,400', share: '10%', delta: '-2.4%', positive: false },
    { country: 'Japan', code: 'JP', volume: '$14,900', share: '8%', delta: '+9.1%', positive: true }
  ],
  deployments: [
    {
      id: 'DEP-904',
      service: 'core-api-gateway',
      env: 'Production',
      owner: 'Raka Pratama',
      progress: 100,
      status: 'Healthy',
      latency: '28ms'
    },
    {
      id: 'DEP-903',
      service: 'billing-worker-v3',
      env: 'Production',
      owner: 'Dina Kusuma',
      progress: 92,
      status: 'Deploying',
      latency: '41ms'
    },
    {
      id: 'DEP-902',
      service: 'svelte-edge-web',
      env: 'Staging',
      owner: 'Budi Santoso',
      progress: 100,
      status: 'Healthy',
      latency: '19ms'
    },
    {
      id: 'DEP-901',
      service: 'realtime-ingest',
      env: 'Production',
      owner: 'Siti Rahma',
      progress: 64,
      status: 'Degraded',
      latency: '112ms'
    },
    {
      id: 'DEP-900',
      service: 'auth-token-issuer',
      env: 'Production',
      owner: 'Andi Wijaya',
      progress: 100,
      status: 'Healthy',
      latency: '24ms'
    }
  ]
};

export const CRM_DATA = {
  metrics: [
    {
      id: 'pipeline',
      label: 'Open Pipeline',
      value: '$412.8k',
      delta: '+18.4%',
      trend: 'up',
      icon: 'TrendingUp',
      color: 'primary',
      subtitle: '34 active deals'
    },
    {
      id: 'winrate',
      label: 'Win Rate',
      value: '36.2%',
      delta: '+4.1%',
      trend: 'up',
      icon: 'PieChart',
      color: 'success',
      subtitle: 'Last 30 days'
    },
    {
      id: 'cycle',
      label: 'Avg. Deal Cycle',
      value: '18 days',
      delta: '-3 days',
      trend: 'up',
      icon: 'ShoppingBag',
      color: 'info',
      subtitle: 'Faster close'
    },
    {
      id: 'closed',
      label: 'Closed Won',
      value: '$148.2k',
      delta: '+22.6%',
      trend: 'up',
      icon: 'DollarSign',
      color: 'warning',
      subtitle: 'This quarter'
    }
  ] satisfies StatMetric[],
  earningTabs: {
    Pipeline: [32, 41, 38, 52, 48, 61, 58, 72, 84],
    Closed: [18, 24, 22, 31, 29, 40, 38, 46, 54],
    Expansion: [8, 12, 15, 14, 19, 24, 22, 28, 34],
    Churn: [6, 5, 7, 4, 5, 3, 4, 3, 2]
  },
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
  deals: [
    {
      account: 'Nusantara Fintech',
      stage: 'Negotiation',
      owner: 'Raka Pratama',
      value: '$64,000',
      probability: 85
    },
    {
      account: 'Orbit Logistics',
      stage: 'Proposal',
      owner: 'Dina Kusuma',
      value: '$42,500',
      probability: 65
    },
    {
      account: 'Garuda Cloud Corp',
      stage: 'Negotiation',
      owner: 'Siti Rahma',
      value: '$88,000',
      probability: 90
    },
    {
      account: 'Kopi Retail Group',
      stage: 'Qualified',
      owner: 'Fajar Nugroho',
      value: '$28,000',
      probability: 45
    },
    { account: 'Merdeka Media', stage: 'Proposal', owner: 'Clara Wijaya', value: '$36,000', probability: 70 }
  ],
  transactions: [
    {
      id: 'TX-8821',
      account: 'Garuda Cloud Corp',
      method: 'Wire Transfer',
      date: '28 Nov 2026',
      status: 'Settled',
      amount: '+$24,500'
    },
    {
      id: 'TX-8820',
      account: 'Nusantara Fintech',
      method: 'Stripe Invoice',
      date: '26 Nov 2026',
      status: 'Settled',
      amount: '+$12,800'
    },
    {
      id: 'TX-8819',
      account: 'Orbit Logistics',
      method: 'ACH Debit',
      date: '24 Nov 2026',
      status: 'Pending',
      amount: '+$8,400'
    },
    {
      id: 'TX-8818',
      account: 'Studio Kreasi',
      method: 'Card •••• 4242',
      date: '21 Nov 2026',
      status: 'Failed',
      amount: '-$1,290'
    },
    {
      id: 'TX-8817',
      account: 'FinFlow ID',
      method: 'Wire Transfer',
      date: '19 Nov 2026',
      status: 'Settled',
      amount: '+$18,000'
    }
  ],
  timeline: [
    {
      title: 'Contract signed — Garuda Cloud Corp',
      time: '14m ago',
      desc: 'Annual Enterprise seat expansion ($88k ARR)',
      color: 'success' as const
    },
    {
      title: 'Security questionnaire approved',
      time: '2h ago',
      desc: 'SOC 2 Type II report shared with Nusantara Fintech',
      color: 'primary' as const
    },
    {
      title: 'Proposal revision sent',
      time: 'Yesterday',
      desc: 'Updated multi-region SLA terms for Orbit Logistics',
      color: 'info' as const
    },
    {
      title: 'Q4 Forecast synced to Ledger',
      time: '3d ago',
      desc: 'Automated revenue recognition completed',
      color: 'warning' as const
    }
  ]
};

export const ECOMMERCE_DATA = {
  stats: [
    {
      label: 'Gross Volume',
      value: '$142,890',
      delta: '+19.4%',
      icon: 'DollarSign',
      color: 'primary' as const
    },
    { label: 'Total Orders', value: '2,841', delta: '+11.2%', icon: 'ShoppingCart', color: 'info' as const },
    {
      label: 'Conversion Rate',
      value: '4.68%',
      delta: '+0.6%',
      icon: 'TrendingUp',
      color: 'success' as const
    },
    {
      label: 'Avg. Order Value',
      value: '$50.30',
      delta: '+3.8%',
      icon: 'CreditCard',
      color: 'warning' as const
    }
  ],
  revenueReport: [
    { month: 'Jan', net: 210, refunds: 24 },
    { month: 'Feb', net: 235, refunds: 19 },
    { month: 'Mar', net: 198, refunds: 28 },
    { month: 'Apr', net: 265, refunds: 21 },
    { month: 'May', net: 290, refunds: 18 },
    { month: 'Jun', net: 274, refunds: 25 },
    { month: 'Jul', net: 318, refunds: 20 },
    { month: 'Aug', net: 304, refunds: 22 },
    { month: 'Sep', net: 348, refunds: 16 }
  ],
  topProducts: [
    {
      name: 'Pro Studio Monitor 27"',
      sku: 'SKU-4567',
      price: '$699.00',
      stock: '42 in stock',
      sales: '412 sold'
    },
    {
      name: 'Mechanical Keyset Tactile',
      sku: 'SKU-3456',
      price: '$189.00',
      stock: '128 in stock',
      sales: '680 sold'
    },
    {
      name: 'USB-C Thunderbolt Dock',
      sku: 'SKU-9485',
      price: '$249.00',
      stock: '18 in stock',
      sales: '315 sold'
    },
    {
      name: 'Ergonomic Desk Mat Wool',
      sku: 'SKU-2345',
      price: '$68.00',
      stock: '94 in stock',
      sales: '890 sold'
    },
    {
      name: 'Noise-Cancelling Headset',
      sku: 'SKU-8959',
      price: '$329.00',
      stock: 'Low stock',
      sales: '274 sold'
    }
  ],
  recentOrders: [
    {
      id: 'ORD-9841',
      customer: 'Alya Putri',
      product: 'Pro Studio Monitor 27"',
      amount: '$699.00',
      status: 'Delivered',
      date: '28 Nov 2026'
    },
    {
      id: 'ORD-9840',
      customer: 'Dimas Saputra',
      product: 'USB-C Thunderbolt Dock',
      amount: '$249.00',
      status: 'Shipped',
      date: '27 Nov 2026'
    },
    {
      id: 'ORD-9839',
      customer: 'Nadia Larasati',
      product: 'Noise-Cancelling Headset',
      amount: '$329.00',
      status: 'Processing',
      date: '27 Nov 2026'
    },
    {
      id: 'ORD-9838',
      customer: 'Fajar Nugroho',
      product: 'Mechanical Keyset Tactile',
      amount: '$189.00',
      status: 'Delivered',
      date: '26 Nov 2026'
    },
    {
      id: 'ORD-9837',
      customer: 'Clara Wijaya',
      product: 'Ergonomic Desk Mat Wool',
      amount: '$68.00',
      status: 'Cancelled',
      date: '25 Nov 2026'
    }
  ]
};
