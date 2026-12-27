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
  /** Allow hiding this column from the Columns menu (default: true) */
  hideable?: boolean;
  /** Include this column in CSV export (default: true) */
  exportable?: boolean;
  /** Value written to CSV instead of the raw field — (value, row) */
  exportValue?: (value: unknown, row: T) => unknown;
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
  // Column visibility
  /** Show a "Columns" menu to hide / show columns (default: false) */
  enableColumnVisibility?: boolean;
  /** Controlled hidden column keys */
  hiddenColumns?: string[];
  /** Initially hidden column keys (uncontrolled mode) */
  defaultHiddenColumns?: string[];
  /** Fired when a column is hidden or shown — (hiddenKeys) */
  onColumnVisibilityChange?: (hiddenKeys: string[]) => void;
  /** Label for 

export interface UseTableDataOptions<T = Record<string, unknown>> {
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enableGlobalSearch?: boolean;
  enablePagination?: boolean;
  defaultPageSize?: number;
  defaultSortDirection?: SortDirection;
  paginationMode?: PaginationMode;
  totalRows?: number;
  enableCollapsible?: boolean;
  childrenKey?: string;
  getRowChildren?: (row: T) => T[] | null;
  onSortChange?: (key: string, direction: SortDirection | null) => void;
  onFilterChange?: (filters: Record<string, unknown>) => void;
  onGlobalSearchChange?: (term: string) => void;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export interface UseTableDataResult<T = Record<string, unknown>> {
  /** All filtered + sorted rows */
  processedData: T[];
  /** Rows on the current page */
  displayData: T[];
  /** null when the server-side total is unknown */
  totalRows: number | null;
  /** null when the server-side total is unknown */
  totalPages: number | null;
  currentPage: number;
  pageSize: number;
  hasNextPage: boolean;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  sortConfig: SortConfig;
  filters: Record<string, unknown>;
  globalSearch: string;
  handleSort: (key: string) => void;
  handleFilter: (key: string, value: unknown) => void;
  setGlobalSearch: (term: string) => void;
}

/** Headless sorting / filtering / pagination logic — build your own table UI on top */
export declare function useTableData<T = Record<string, unknown>>(
  data: T[] | null | undefined,
  columns: Column<T>[],
  options?: UseTableDataOptions<T>,
): UseTableDataResult<T>;

/** Build CSV text — honours col.exportable and col.exportValue */
export declare function toCsv<T = Record<string, unknown>>(rows: T[], columns: Column<T>[]): string;

/** Download rows as a CSV file (browser only) */
export declare function exportToCsv<T = Record<string, unknown>>(
  rows: T[],
  columns: Column<T>[],
  filename?: string,
): void;the Columns button (default: 'Columns') */
  columnsLabel?: ReactNode;
  // Export
  /** Show an Export button that downloads filtered rows as CSV (default: false) */
  enableExport?: boolean;
  /** Download file name (default: 'export.csv') */
  exportFilename?: string;
  /** Label for the Export button (default: 'Export') */
  exportLabel?: ReactNode;
  /** Replace the built-in CSV download — receives all filtered rows and visible columns */
  onExport?: (rows: T[], columns: Column<T>[]) => void;
  // Loading / empty state
  /** Show skeleton rows instead of data (default: false) */
  loading?: boolean;
  /** Number of skeleton rows while loading (default: page size, max 10) */
  loadingRows?: number;
  /** Content shown when there are no rows (default: 'No data available') */
  emptyMessage?: ReactNode;
  // Deprecated (kept for backward compatibility)
  showRowSubtitle?: boolean;
  rowSubtitleKey?: string;
  getRowSubtitle?: (row: T) => ReactNode;
  rowSubtitleClassName?: string;
}

export declare function AdvancedTable<T = Record<string, unknown>>(
  props: AdvancedTableProps<T>,
): ReactElement;
