import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME_CONFIG,
  PRIMITIVE_PALETTE,
  THEME_PRESETS,
  getChartPalette,
  registerTranslations,
  tokens
} from './theme';

describe('theme design tokens', () => {
  it('provides 12 curated accent presets and a valid Linear Luxury default theme', () => {
    expect(THEME_PRESETS).toHaveLength(12);
    expect(DEFAULT_THEME_CONFIG.mode).toBe('dark');
    expect(DEFAULT_THEME_CONFIG.preset).toBe('indigo');
    expect(DEFAULT_THEME_CONFIG.radius).toBe('balanced');
  });

  it('exports typed CSS variable helpers and primitive palette constants', () => {
    expect(tokens.primary).toBe('var(--primary)');
    expect(tokens.success).toBe('var(--success)');
    expect(tokens.bgCard).toBe('var(--bg-card)');
    expect(tokens.border).toBe('var(--border-color)');
    expect(tokens.radius.md).toBe('var(--radius-md)');
    expect(tokens.shadow.dropdown).toBe('var(--shadow-dropdown)');
    expect(tokens.font.mono).toBe('var(--font-mono)');
    expect(PRIMITIVE_PALETTE.obsidian850).toBe('#131726');
  });

  it('returns dark obsidian luxury chart palette in dark mode', () => {
    const dark = getChartPalette('dark', 'indigo');
    const light = getChartPalette('light', 'indigo');

    expect(dark.card).toBe('#2f3349');
    expect(dark.primary).toBe('#818cf8');
    expect(light.card).toBe('#ffffff');
    expect(light.primary).toBe('#6366f1');
  });

  it('allows registering custom i18n translations without throwing', () => {
    expect(() => registerTranslations({ 'Custom Label': 'Label Kustom' })).not.toThrow();
  });
});
