export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentColorId = 'cobalt' | 'emerald' | 'indigo' | 'slate';

export interface AccentPreset {
  id: AccentColorId;
  label: string;
  lightHex: string;
  lightHoverHex: string;
  darkHex: string;
  darkHoverHex: string;
}

export const ACCENT_PRESETS: Record<AccentColorId, AccentPreset> = {
  cobalt: {
    id: 'cobalt',
    label: 'Cobalt Blue',
    lightHex: '#2563eb',
    lightHoverHex: '#1d4ed8',
    darkHex: '#3b82f6',
    darkHoverHex: '#2563eb',
  },
  indigo: {
    id: 'indigo',
    label: 'Deep Indigo',
    lightHex: '#4f46e5',
    lightHoverHex: '#4338ca',
    darkHex: '#6366f1',
    darkHoverHex: '#4f46e5',
  },
  emerald: {
    id: 'emerald',
    label: 'Pine Emerald',
    lightHex: '#059669',
    lightHoverHex: '#047857',
    darkHex: '#10b981',
    darkHoverHex: '#059669',
  },
  slate: {
    id: 'slate',
    label: 'Obsidian Slate',
    lightHex: '#0f172a',
    lightHoverHex: '#1e293b',
    darkHex: '#e2e8f0',
    darkHoverHex: '#cbd5e1',
  },
};

export const THEME_STORAGE_KEY = 'nexapilot_theme_config_v1';
export const DATA_STORAGE_KEY = 'nexapilot_demo_state_v1';
