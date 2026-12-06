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
