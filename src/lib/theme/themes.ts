export type TableThemeId = 'violet' | 'obsidian' | 'neon' | 'wood';

export interface TableThemeDefinition {
  id: TableThemeId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchAccent: string;
  isNeon?: boolean;
}

export const TABLE_THEMES: TableThemeDefinition[] = [
  {
    id: 'violet',
    name: 'Royal Violet',
    subtitle: 'Purple velvet & crowned gold spade',
    swatchPrimary: '#2a0f4d',
    swatchSecondary: '#110524',
    swatchAccent: '#f2bf49',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Gold',
    subtitle: 'Matte black & royal gold crown',
    swatchPrimary: '#1b1712',
    swatchSecondary: '#080705',
    swatchAccent: '#f2bf49',
  },
  {
    id: 'neon',
    name: 'Cyber Neon',
    subtitle: 'Electric hex grid & cyan spade',
    swatchPrimary: '#0b1e46',
    swatchSecondary: '#040a1a',
    swatchAccent: '#22d3ee',
    isNeon: true,
  },
  {
    id: 'wood',
    name: 'Classic Wood',
    subtitle: 'Warm dark walnut tabletop',
    swatchPrimary: '#643518',
    swatchSecondary: '#2d1407',
    swatchAccent: '#eab308',
  },
];

export const DEFAULT_TABLE_THEME: TableThemeId = 'violet';

export function isTableThemeId(value: string | null): value is TableThemeId {
  return (
    value === 'violet' ||
    value === 'obsidian' ||
    value === 'neon' ||
    value === 'wood'
  );
}
