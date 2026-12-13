export interface DateRangeValue {
  start: string;
  end: string;
}

/**
 * Typed CSS Custom Property helpers so TypeScript / ECharts / Canvas code
 * gets full IDE autocomplete and avoids raw CSS var typos.
 */
export const tokens = {
  // Primary & Semantic Colors
  primary: 'var(--primary)',
  primaryHover: 'var(--primary-hover)',
  primarySoft: 'var(--primary-soft)',
  primaryRing: 'var(--primary-ring)',
  primaryForeground: 'var(--primary-foreground)',
  success: 'var(--success)',
  successSoft: 'var(--success-soft)',
  warning: 'var(--warning)',
  warningSoft: 'var(--warning-soft)',
  danger: 'var(--danger)',
  dangerSoft: 'var(--danger-soft)',
  info: 'var(--info)',
  infoSoft: 'var(--info-soft)',

  // Surfaces & Typography
  bgBody: 'var(--bg-body)',
  bgCard: 'var(--bg-card)',
  bgSubtle: 'var(--bg-subtle)',
  bgHover: 'var(--bg-hover)',
  bgInput: 'var(--bg-input)',
  sidebarBg: 'var(--sidebar-bg)',
  sidebarText: 'var(--sidebar-text)',
  sidebarMuted: 'var(--sidebar-muted)',
  sidebarBorder: 'var(--sidebar-border)',
  textPrimary: 'var(--text-primary)',
  textSecondary: 'var(--text-secondary)',
  textMuted: 'var(--text-muted)',
  border: 'var(--border-color)',
  borderStrong: 'var(--border-strong)',

  // Typography, Radius & Elevation
  font: {
    sans: 'var(--font-sans)',
    mono: 'var(--font-mono)'
  },
  radius: {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
    xl: 'var(--radius-xl)'
  },
  shadow: {
    xs: 'var(--shadow-xs)',
    card: 'var(--shadow-card)',
    cardHover: 'var(--shadow-card-hover)',
    dropdown: 'var(--shadow-dropdown)',
    primary: 'var(--shadow-primary)'
  }
} as const;

export type VexaTokens = typeof tokens;

/** Primitive hex palette values mirroring tokens.css for Canvas/ECharts integrations. */
export const PRIMITIVE_PALETTE = {
  white: '#ffffff',
  zinc200: '#e6e6ea',
  zinc500: '#71717a',
  zinc950: '#09090b',
  slate100: '#f1f5f9',
  slate400: '#94a3b8',
  slate700: '#2f3b52',
  slate850: '#131726',
  obsidian950: '#090b12',
  obsidian900: '#0e111b',
  obsidian850: '#131726',
  obsidian800: '#1a2033',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  indigo500: '#6366f1',
  indigo600: '#4f46e5',
  zinc150: '#f4f4f5',
  zinc900: '#18181b',
  emerald500: '#10b981',
  emerald600: '#059669',
  violet500: '#8b5cf6',
  violet600: '#7c3aed',
  amber500: '#f59e0b',
  amber600: '#d97706'
} as const;
