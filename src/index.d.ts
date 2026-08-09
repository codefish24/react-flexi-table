import type { ReactNode, ReactElement } from 'react';

export type HeaderCase = 'uppercase' | 'lowercase' | 'title' | 'sentence' | 'none';
export type FilterType = 'text' | 'select' | 'number' | 'boolean' | 'date' | 'daterange';
export type SortDirection = 'asc' | 'desc';
export type SortConfig = { key: string; direction: SortDirection } | null;
export type Align = 'left' | 'center' | 'right';
export type Framework = 'tailwind' | 'bootstrap';
export type RowKey = string | number;

export interface FontSizeValue {
  wrapper: string;
  header: string;
  body: string;
}

export type FontSize = 'sm' | 'md' | 'lg' | FontSizeValue;

export interface Column<T = Record<string, unknown>> {
  key: string;
  title: string;
  /** Allow sorting on this column (default: true) */
  sortable?: boolean;
  /** Show a filter input (requires enableFiltering) */
  filterable?: boolean;
  /** Filter input type (default: 'text') */
  filterType?: FilterType;
  /** Options for the 'select' filter type */
  filterOptions?: Array<string | number>;
  /** Custom cell renderer — (value, row) */
  render?: (value: unknown, row: T) => ReactNode;
  /** Footer cell content — receives all filtered rows */
  footerSummary?: (rows: T[]) => ReactNode;
  align?: Align;
  width?: number | string;
  minWidth?: number | string;
  headerClassName?: string;
  cellClassName?: string;
  headerCase?: HeaderCase;
}

export interface FooterSummaryConfig {
  /** Turn the footer row on — takes precedence over enableFooter */
  enabled?: boolean;
  showColumnSummaries?: boolean;
}

export interface AdvancedTableProps<T = Record<string, unknown>> {
  data?: T[];
  columns?: Column<T>[];
  /** Sort on column header click (default: true) */
  enableSorting?: boolean;
  /** Show per-column filter inputs (default: false) */
  enableFiltering?: boolean;
  /** Show the global search bar (default: true) */
  enableGlobalSearch?: boolean;
  /** Show footer row (legacy — prefer footerSummaryConfig.enabled) */
  enableFooter?: boolean;
  /** Show pagination bar (default: true) */
  enablePagination?: boolean;
  /** Rows shown per page */
  defaultPageSize?: number;
  /** Page size dropdown options */
  pageSizeOptions?: number[];
  /** 'tailwind' or 'bootstrap' */
  uiFramework?: Framework;
  /** CSS class applied to the container */
  fontFamily?: string;
  /** Font size preset ('sm' | 'md' | 'lg') or custom { wrapper, header, body } */
  fontSize?: FontSize;
  /** Custom row key resolver — (row, index) */
  getRowKey?: (row: T, index: number) => RowKey;
  /** Placeholder for the search input */
  globalSearchPlaceholder?: string;
  footerSummaryConfig?: FooterSummaryConfig;
  /** Show a full-width detail row beneath each data row (default: false) */
  showRowDetail?: boolean;
  /** Field name for row detail in row data (default: 'detail') */
  rowDetailKey?: string;
  /** Custom row detail renderer — (row) */
  getRowDetail?: (row: T) => ReactNode;
  /** Custom CSS class for the row detail row */
  rowDetailClassName?: string;
  // Row selection
  /** Show a checkbox column for row selection (default: false) */
  enableRowSelection?: boolean;
  /** Controlled selected row keys */
  selectedRowKeys?: RowKey[];
  /** Fired whenever the selection changes — (keys) */
  onSelectionChange?: (keys: RowKey[]) => void;
  // Change callbacks — useful for server-side data / external state
  /** Fired on sort toggle — (key, direction | null) */
  onSortChange?: (key: string, direction: SortDirection | null) => void;
  /** Fired when any column filter changes — (filters) */
  onFilterChange?: (filters: Record<string, unknown>) => void;
  /** Fired when the global search term changes — (term) */
  onGlobalSearchChange?: (term: string) => void;
  /** Fired when the page changes — (page) */
  onPageChange?: (page: number) => void;
  /** Fired when the page size changes — (size) */
  onPageSizeChange?: (size: number) => void;
  // Deprecated (kept for backward compatibility)
  showRowSubtitle?: boolean;
  rowSubtitleKey?: string;
  getRowSubtitle?: (row: T) => ReactNode;
  rowSubtitleClassName?: string;
}

export declare function AdvancedTable<T = Record<string, unknown>>(
  props: AdvancedTableProps<T>,
): ReactElement;
