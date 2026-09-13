import type { ReactNode, ReactElement } from 'react';

export type HeaderCase = 'uppercase' | 'lowercase' | 'title' | 'sentence' | 'none';
export type FilterType = 'text' | 'select' | 'number' | 'boolean' | 'date' | 'daterange';
export type SortDirection = 'asc' | 'desc';
export type SortConfig = { key: string; direction: SortDirection } | null;
export type Align = 'left' | 'center' | 'right';
export type Framework = 'tailwind' | 'bootstrap';
export type RowKey = string | number;
export type PaginationMode = 'client' | 'server';
/** A page size dropdown option — a plain number or a custom-labeled value (use -1 for "all rows") */
export type PageSizeOption = number | { value: number; label: ReactNode };
/** Custom sort icon — a static element or a render function with sort state */
export type AdvancedTableSortIcon =
  | ReactNode
  | ((props: { direction: SortDirection | null; active: boolean }) => ReactNode);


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
  /** Initial/default sort direction for this column (default: 'asc') */
  sortDirection?: SortDirection;
  /** Hide the sort icon when this column is not the active sort (default: false) */
  hideSortIcon?: boolean;
  /** Custom sort icon — ReactNode or render function receiving { direction, active } */
  sortIcon?: ReactNode | ((props: { direction: SortDirection | null; active: boolean }) => ReactNode);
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
  /** Page size dropdown options; use { value: -1, label: 'All' } to offer all rows */
  pageSizeOptions?: PageSizeOption[];
  /** 'client' paginates `data` locally; 'server' treats `data` as the already-paginated current page (default: 'client') */
  paginationMode?: PaginationMode;
  /** Authoritative row count in server mode; omit when the total is unknown (hides "of N") */
  totalRows?: number;
  /** Show the first-page button (default: true) */
  showFirstPageButton?: boolean;
  /** Show the last-page button (default: true) */
  showLastPageButton?: boolean;
  /** Default sort direction used when a column becomes active (default: 'asc') */
  defaultSortDirection?: SortDirection;
  /** Hide the sort icon on inactive columns (default: false) */
  hideSortIcons?: boolean;
  /** Custom sort icon for all columns; ReactNode or render function receiving { direction, active } */
  sortIcon?: AdvancedTableSortIcon;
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
  // Collapsible rows
  /** Enable expand/collapse for rows with children (default: false) */
  enableCollapsible?: boolean;
  /** Field name for child rows in data (default: 'children') */
  childrenKey?: string;
  /** Custom function to get children from a row — (row) => row[] */
  getRowChildren?: (row: T) => T[] | null;
  /** Controlled expanded row keys */
  expandedRowKeys?: RowKey[];
  /** Fired when expanded rows change — (expandedKeys) */
  onExpandChange?: (expandedKeys: RowKey[]) => void;
  /** Initial expanded keys in uncontrolled mode */
  defaultExpandedKeys?: RowKey[];
  /** Custom expand/collapse icon — ReactNode or render function receiving { expanded } */
  expandIcon?: ReactNode | ((props: { expanded: boolean }) => ReactNode);
  /** Pixels per nesting level for indent (default: 24) */
  indentSize?: number;
  /** Maximum nesting depth to render */
  maxNestingDepth?: number;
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
