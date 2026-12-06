export interface VDataColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
  hiddenByDefault?: boolean;
}

export type DensityMode = 'compact' | 'comfortable' | 'spacious';

export interface SavedTableView {
  id: string;
  name: string;
  query: string;
  density: DensityMode;
  sorting: Array<{ id: string; desc: boolean }>;
  columnVisibility: Record<string, boolean>;
}
