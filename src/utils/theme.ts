export * from './i18n';
export * from './theme/tokens';
export * from './theme/presets';

import { PRIMITIVE_PALETTE } from './theme/tokens';
import {
  DEFAULT_THEME_CONFIG,
  THEME_FONTS,
  THEME_PRESETS,
  type ThemeConfig,
  type ThemeFont,
  type ThemeMode,
  type ThemePreset
} from './theme/presets';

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
