export * from './i18n';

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

export type ThemeMode = 'light' | 'dark' | 'semi-dark';
export type ThemePreset =
  | 'indigo'
  | 'violet'
  | 'rose'
  | 'coral'
  | 'amber'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'cobalt'
  | 'fuchsia'
  | 'lime'
  | 'zinc';
export type ThemeSkin = 'crisp' | 'elevated';
export type ThemeRadius = 'sharp' | 'balanced' | 'rounded' | 'pill';
export type ThemeFont = 'public-sans' | 'inter' | 'geist' | 'jakarta' | 'ibm-plex';
export type LayoutMode = 'vertical' | 'horizontal';
export type ContentWidth = 'fluid' | 'boxed';
export type DirectionMode = 'ltr' | 'rtl';

export interface ThemeConfig {
  mode: ThemeMode;
  preset: ThemePreset;
  customColor: string;
  radius: ThemeRadius;
  font: ThemeFont;
  skin: ThemeSkin;
  layout: LayoutMode;
  contentWidth: ContentWidth;
  direction: DirectionMode;
  sidebarCollapsed: boolean;
}

export const DEFAULT_PRIMARY_COLOR = '#7367f0';

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  mode: 'dark',
  preset: 'indigo',
  customColor: '',
  radius: 'balanced',
  font: 'public-sans',
  skin: 'crisp',
  layout: 'vertical',
  contentWidth: 'fluid',
  direction: 'ltr',
  sidebarCollapsed: false
};

export interface ThemeFontMeta {
  id: ThemeFont;
  label: string;
  tagline: string;
  family: string;
  googleHref: string;
}

export const THEME_FONTS: ThemeFontMeta[] = [
  {
    id: 'public-sans',
    label: 'Public Sans',
    tagline: 'Vuexy standard — self-hosted variable',
    family:
      "'Public Sans Variable', 'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleHref: ''
  },
  {
    id: 'inter',
    label: 'Inter',
    tagline: 'Linear / Stripe — sharp UI clarity',
    family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleHref: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
  },
  {
    id: 'geist',
    label: 'Geist',
    tagline: 'Vercel — modern technical sans',
    family: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleHref: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap'
  },
  {
    id: 'jakarta',
    label: 'Plus Jakarta Sans',
    tagline: 'Warm geometric studio sans',
    family: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleHref: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
  },
  {
    id: 'ibm-plex',
    label: 'IBM Plex Sans',
    tagline: 'Enterprise & fintech precision',
    family: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    googleHref: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap'
  }
];

export interface ThemePresetMeta {
  id: ThemePreset;
  label: string;
  tagline: string;
  color: string;
  secondary: string;
  gradient: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'indigo',
    label: 'Linear Indigo',
    tagline: 'Electric indigo → violet',
    color: '#6366f1',
    secondary: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
  },
  {
    id: 'violet',
    label: 'Raycast Orchid',
    tagline: 'Deep violet → magenta',
    color: '#8b5cf6',
    secondary: '#d946ef',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)'
  },
  {
    id: 'rose',
    label: 'Crimson Rose',
    tagline: 'Velvet rose → ruby',
    color: '#f43f5e',
    secondary: '#ec4899',
    gradient: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 100%)'
  },
  {
    id: 'coral',
    label: 'Sunset Coral',
    tagline: 'Warm coral → ember',
    color: '#fb7185',
    secondary: '#f97316',
    gradient: 'linear-gradient(135deg, #fb7185 0%, #f97316 100%)'
  },
  {
    id: 'amber',
    label: 'Solar Gold',
    tagline: 'Luxury amber → gold',
    color: '#f59e0b',
    secondary: '#eab308',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)'
  },
  {
    id: 'emerald',
    label: 'Cyber Emerald',
    tagline: 'Supabase emerald → teal',
    color: '#10b981',
    secondary: '#14b8a6',
    gradient: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)'
  },
  {
    id: 'teal',
    label: 'Aurora Mint',
    tagline: 'Luminous teal → cyan',
    color: '#14b8a6',
    secondary: '#06b6d4',
    gradient: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)'
  },
  {
    id: 'cyan',
    label: 'Arctic Cyan',
    tagline: 'Crisp cyan → azure',
    color: '#06b6d4',
    secondary: '#3b82f6',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)'
  },
  {
    id: 'cobalt',
    label: 'Electric Cobalt',
    tagline: 'Cobalt blue → indigo',
    color: '#3b82f6',
    secondary: '#6366f1',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)'
  },
  {
    id: 'fuchsia',
    label: 'Neon Fuchsia',
    tagline: 'Vibrant fuchsia → purple',
    color: '#d946ef',
    secondary: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #d946ef 0%, #8b5cf6 100%)'
  },
  {
    id: 'lime',
    label: 'Acid Lime',
    tagline: 'Volt lime → emerald',
    color: '#84cc16',
    secondary: '#10b981',
    gradient: 'linear-gradient(135deg, #84cc16 0%, #10b981 100%)'
  },
  {
    id: 'zinc',
    label: 'Obsidian Mono',
    tagline: 'Vercel high-contrast',
    color: '#18181b',
    secondary: '#71717a',
    gradient: 'linear-gradient(135deg, #27272a 0%, #71717a 100%)'
  }
];

export const THEME_STORAGE_KEY = 'vexa-theme-config-v3';

export function loadThemeConfig(): ThemeConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_THEME_CONFIG };
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_THEME_CONFIG };
    return { ...DEFAULT_THEME_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_THEME_CONFIG };
  }
}

const DARK_PRESET_COLORS: Record<ThemePreset, string> = {
  indigo: '#818cf8',
  violet: '#a78bfa',
  rose: '#fb7185',
  coral: '#fb923c',
  amber: '#fbbf24',
  emerald: '#34d399',
  teal: '#2dd4bf',
  cyan: '#22d3ee',
  cobalt: '#60a5fa',
  fuchsia: '#e879f9',
  lime: '#a3e635',
  zinc: PRIMITIVE_PALETTE.zinc150
};

export const THEME_MODE_PREVIEWS: Array<{
  id: ThemeMode;
  label: string;
  desc: string;
  bg: string;
  rail: string;
  card: string;
}> = [
  {
    id: 'dark',
    label: 'Ergonomic Dark',
    desc: 'Lifted slate canvas for low eye strain',
    bg: '#25293c',
    rail: '#2f3349',
    card: '#363b54'
  },
  {
    id: 'light',
    label: 'Clean Light',
    desc: 'Crisp studio neutral canvas',
    bg: '#f4f5f7',
    rail: '#ffffff',
    card: '#ffffff'
  },
  {
    id: 'semi-dark',
    label: 'Semi-Dark Rail',
    desc: 'Dark sidebar + light workspace',
    bg: '#f4f5f7',
    rail: '#2f3349',
    card: '#ffffff'
  }
];

export function getChartPalette(mode: ThemeMode, preset: ThemePreset, customColor?: string) {
  const isDark = mode === 'dark';
  const basePrimary = THEME_PRESETS.find((p) => p.id === preset)?.color ?? PRIMITIVE_PALETTE.indigo500;
  const resolvedPrimary =
    customColor && /^#[0-9a-fA-F]{6}$/.test(customColor)
      ? customColor
      : isDark
        ? DARK_PRESET_COLORS[preset]
        : basePrimary;
  return {
    primary: resolvedPrimary,
    success: isDark ? '#34d399' : '#059669',
    info: isDark ? '#38bdf8' : '#0ea5e9',
    warning: isDark ? '#fbbf24' : '#d97706',
    danger: isDark ? '#f87171' : '#ef4444',
    violet: isDark ? '#a78bfa' : '#8b5cf6',
    pink: isDark ? '#f472b6' : '#ec4899',
    text: isDark ? '#d6daf0' : '#1f232e',
    muted: isDark ? '#8c93b4' : PRIMITIVE_PALETTE.zinc500,
    grid: isDark ? 'rgba(255, 255, 255, 0.08)' : PRIMITIVE_PALETTE.zinc200,
    card: isDark ? '#2f3349' : PRIMITIVE_PALETTE.white
  };
}

const CUSTOM_CSS_KEYS = [
  '--primary',
  '--primary-hover',
  '--primary-gradient',
  '--primary-soft',
  '--primary-ring',
  '--primary-glow',
  '--primary-foreground'
] as const;

export function applyThemeConfig(config: ThemeConfig): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const fontId: ThemeFont = config.font ?? 'public-sans';
  const prevMode = root.getAttribute('data-theme');
  const modeChanged = Boolean(prevMode && prevMode !== config.mode);

  const commit = () => {
    root.setAttribute('data-theme', config.mode);
    root.setAttribute('data-preset', config.preset);
    root.setAttribute('data-skin', config.skin);
    root.setAttribute('data-radius', config.radius ?? 'balanced');
    root.setAttribute('data-font', fontId);
    root.setAttribute('dir', config.direction);

    if (config.customColor && /^#[0-9a-fA-F]{6}$/.test(config.customColor)) {
      const hex = config.customColor;
      root.style.setProperty('--primary', hex);
      root.style.setProperty('--primary-hover', `color-mix(in srgb, ${hex} 85%, #ffffff)`);
      root.style.setProperty(
        '--primary-gradient',
        `linear-gradient(135deg, ${hex} 0%, color-mix(in srgb, ${hex} 68%, #a855f7) 100%)`
      );
      root.style.setProperty('--primary-soft', `color-mix(in srgb, ${hex} 17%, transparent)`);
      root.style.setProperty('--primary-ring', `color-mix(in srgb, ${hex} 38%, transparent)`);
      root.style.setProperty('--primary-glow', `color-mix(in srgb, ${hex} 44%, transparent)`);
      root.style.setProperty('--primary-foreground', '#ffffff');
    } else {
      for (const key of CUSTOM_CSS_KEYS) root.style.removeProperty(key);
    }

    if (config.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  // Native View Transitions API for smooth Light <-> Dark cross-fade (0 kB, graceful fallback)
  const docWithVT = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (modeChanged && typeof docWithVT.startViewTransition === 'function' && !prefersReduced) {
    docWithVT.startViewTransition(commit);
  } else {
    commit();
  }

  // Lazy-load the selected Google Font stylesheet on demand (zero LCP penalty for unused fonts)
  const fontMeta = THEME_FONTS.find((f) => f.id === fontId);
  if (fontMeta && fontId !== 'public-sans') {
    const linkId = `vexa-font-${fontId}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = fontMeta.googleHref;
      document.head.appendChild(link);
    }
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}
