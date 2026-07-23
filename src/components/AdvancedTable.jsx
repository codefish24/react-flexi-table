import React, { useMemo, useEffect, useRef } from 'react';
import { useTableData } from '../hooks/useTableData';
import { TableHeader } from './TableHeader';
import { TableFooter } from './TableFooter';

// Font size presets
const FONT_SIZE_PRESETS = {
  sm: { wrapper: '0.8125rem', header: '0.6875rem', body: '0.75rem' },     // 13px, 11px, 12px
  md: { wrapper: '0.875rem', header: '0.75rem', body: '0.8125rem' },      // 14px, 12px, 13px (default)
  lg: { wrapper: '1rem', header: '0.875rem', body: '0.9375rem' },         // 16px, 14px, 15px
};

function resolveFontSize(fontSize) {
  if (typeof fontSize === 'string' && FONT_SIZE_PRESETS[fontSize]) {
    return FONT_SIZE_PRESETS[fontSize];
  }
  if (typeof fontSize === 'object' && fontSize !== null) {
    return {
      wrapper: fontSize.wrapper || FONT_SIZE_PRESETS.md.wrapper,
      header: fontSize.header || FONT_SIZE_PRESETS.md.header,
      body: fontSize.body || FONT_SIZE_PRESETS.md.body,
    };
  }
  return FONT_SIZE_PRESETS.md;
}

export function AdvancedTable({
  data = [],
  columns = [],
  enableSorting = true,           // default: sorting ON
  enableFiltering = false,         // default: column filters OFF
  enableGlobalSearch = true,       // default: global search ON
  enableFooter = false,            // default: footer OFF
  enablePagination = true,         // default: pagination ON
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  uiFramework = 'tailwind',
  fontFamily = 'font-inter',
  fontSize = 'md',                 // 'sm' | 'md' | 'lg' | { wrapper, header, body }
  getRowKey,
  globalSearchPlaceholder = 'Search...',
  footerSummaryConfig = { enabled: false, showColumnSummaries: true }, // default: footer group OFF
  showRowDetail,                   // default: row detail OFF
  rowDetailKey,                    // default: 'detail' field (resolved below)
  getRowDetail,                    // custom row detail renderer
  rowDetailClassName,              // custom row detail class
  // Deprecated aliases (kept for backward compatibility)
  showRowSubtitle,
  rowSubtitleKey,
  getRowSubtitle,
  rowSubtitleClassName,
}) {
  // Resolve font sizes
  const resolvedFontSize = useMemo(() => resolveFontSize(fontSize), [fontSize]);

  // Resolve new rowDetail props, falling back to deprecated subtitle aliases
  const effectiveShowRowDetail = showRowDetail ?? showRowSubtitle ?? false;
  const effectiveRowDetailKey = rowDetailKey ?? rowSubtitleKey ?? 'detail';
  const effectiveGetRowDetail = getRowDetail ?? getRowSubtitle;
  const effectiveRowDetailClassName = rowDetailClassName ?? rowSubtitleClassName;

  // Warn once in dev if old subtitle props are used
  const _subtitleWarned = useRef(false);
  useEffect(() => {
    const isDev = import.meta?.env?.DEV ?? process.env.NODE_ENV === 'development';
    if (!isDev || _subtitleWarned.current) return;
    if (
      showRowSubtitle !== undefined ||
      rowSubtitleKey !== undefined ||
      getRowSubtitle !== undefined ||
      rowSubtitleClassName !== undefined
    ) {
      _subtitleWarned.current = true;
      console.warn(
        '[react-flexi-table] `showRowSubtitle`, `rowSubtitleKey`, `getRowSubtitle`, and `rowSubtitleClassName` are deprecated. Use `showRowDetail`, `rowDetailKey`, `getRowDetail`, and `rowDetailClassName` instead.'
      );
    }
  }, [showRowSubtitle, rowSubtitleKey, getRowSubtitle, rowSubtitleClassName]);

  // Show star reminder once on first mount (dev only)
  const _starShown = useRef(false);
  useEffect(() => {
    const isDev = import.meta?.env?.DEV ?? process.env.NODE_ENV === 'development';
    if (!isDev || _starShown.current) return;
    _starShown.current = true;
    setTimeout(() => {
      console.log(
        '%c✨ Enjoying react-flexi-table? Give it a star → https://github.com/codefish24/react-flexi-table',
        'color: #f59e0b; font-size: 14px; font-weight: bold;'
      );
    }, 1000);
  }, []);

  // Guard against null/undefined data responses to avoid a white-screen crash
  const tableData = Array.isArray(data) ? data : [];

  const {
    processedData,
    displayData,
    totalRows,
    totalPages,
    currentPage,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
    sortConfig,
    filters,
    globalSearch,
    handleSort,
    handleFilter,
    setGlobalSearch,
  } = useTableData(
    tableData, columns, enableSorting, enableFiltering, enableGlobalSearch,
    enablePagination, defaultPageSize,
  );

  // Summaries computed over full filtered data, not just the current page
  const summaries = useMemo(() => {
    const result = {};
    columns.forEach(col => {
      if (col.footerSummary) result[col.key] = col.footerSummary(processedData);
    });
    return result;
  }, [columns, processedData]);

  const tailwindStyles = useMemo(() => ({
    container: `${fontFamily} w-full`,
    card: 'bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden',
    searchContainer: 'px-6 pt-5 pb-4 border-b border-gray-100',
    searchWrapper: 'relative',
    searchInput: 'w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all',
    table: 'min-w-full',
    tableHeader: 'bg-gray-50 border-b border-gray-100',
    tableRow: 'border-b border-gray-50 hover:bg-blue-50/40 transition-colors duration-100',
    tableCell: 'px-6 py-3.5 text-gray-700',
    thCell: 'px-6 py-3.5 font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap',
    filterInput: 'mt-2 w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 normal-case tracking-normal font-normal transition-all',
    sortIcon: 'ml-1.5 inline-flex',
    sortButton: 'inline-flex items-center gap-1 cursor-pointer hover:text-blue-600 transition-colors font-semibold tracking-wider',
    emptyState: 'text-center py-16 text-gray-400',
    pagination: 'flex items-center justify-between px-6 py-4 border-t border-gray-100',
    paginationInfo: 'text-gray-400 font-medium',
    paginationControls: 'flex items-center gap-1',
    paginationButton: 'w-8 h-8 inline-flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors',
    paginationButtonActive: 'w-8 h-8 inline-flex items-center justify-center rounded-lg bg-blue-500 text-white font-semibold shadow-sm',
    paginationSelect: 'border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white text-gray-600 mr-2 cursor-pointer',
    rowDetail: 'text-red-500 text-xs mt-0.5 tracking-wide',
  }), [fontFamily]);

  const bootstrapStyles = useMemo(() => ({
    container: `${fontFamily} w-100`,
    card: 'card border-0 rounded-4 overflow-hidden',
    searchContainer: 'px-4 pt-4 pb-3 border-bottom border-light-subtle bg-white',
    searchWrapper: 'position-relative',
    searchInput: 'form-control rounded-3 ps-5 bg-light border-light-subtle',
    table: 'table table-hover mb-0',
    tableHeader: 'border-bottom border-light-subtle',
    tableRow: 'border-bottom border-light-subtle',
    tableCell: 'align-middle px-4 py-3 text-secondary-emphasis',
    thCell: 'align-middle px-4 py-3 fw-semibold text-uppercase text-body-tertiary small bg-light bg-opacity-75 whitespace-nowrap',
    filterInput: 'form-control form-control-sm rounded-2 mt-1 border-light-subtle',
    sortIcon: 'ms-1',
    sortButton: 'd-inline-flex align-items-center gap-1 cursor-pointer user-select-none small fw-semibold',
    emptyState: 'text-center py-5 text-body-tertiary',
    pagination: 'd-flex align-items-center justify-content-between px-4 py-3 border-top border-light-subtle bg-white',
    paginationInfo: 'text-body-tertiary small fw-medium',
    paginationControls: 'd-flex align-items-center gap-1',
    paginationButton: 'btn btn-sm btn-light rounded-3 text-secondary border-0',
    paginationButtonActive: 'btn btn-sm btn-primary rounded-3 fw-semibold shadow-sm',
    paginationSelect: 'form-select form-select-sm rounded-3 border-light-subtle me-2',
    rowDetail: 'text-danger small',
  }), [fontFamily]);

  const styles = useMemo(
    () => (uiFramework === 'tailwind' ? tailwindStyles : bootstrapStyles),
    [uiFramework, tailwindStyles, bootstrapStyles],
  );

  const resolveRowKey = (row, idx) => {
    if (typeof getRowKey === 'function') return getRowKey(row, idx);
    if (row?.id != null) return row.id;
    return `${idx}-${columns.map((col) => row?.[col.key]).join('|')}`;
  };

  // Resolve row detail
  const resolveRowDetail = (row) => {
    if (!effectiveShowRowDetail) return null;

    // Priority: getRowDetail function > rowDetailKey field
    if (typeof effectiveGetRowDetail === 'function') {
      return effectiveGetRowDetail(row);
    }

    return row?.[effectiveRowDetailKey] || null;
  };

  const startRow = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(currentPage * pageSize, totalRows);

  return (
    <div className={styles.container} style={{ fontSize: resolvedFontSize.wrapper }}>
      <div className={styles.card}>
      {enableGlobalSearch && (
        <div className={styles.searchContainer}>
          <div className={styles.searchWrapper}>
            <svg
              style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="6.5" cy="6.5" r="5" stroke="#9CA3AF" strokeWidth="1.5"/>
              <path d="M10.5 10.5L14 14" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input type="text" className={styles.searchInput} placeholder={globalSearchPlaceholder}
                   value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} />
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={styles.table}>
          <TableHeader columns={columns} sortConfig={sortConfig} filters={filters}
                       enableSorting={enableSorting} enableFiltering={enableFiltering}
                       onSort={handleSort} onFilter={handleFilter} uiFramework={uiFramework} styles={styles}
                       fontSize={resolvedFontSize} />
          <tbody>
            {displayData.map((row, idx) => {
              const detail = resolveRowDetail(row);
              return (
                <React.Fragment key={resolveRowKey(row, idx)}>
                  <tr className={[styles.tableRow, detail && uiFramework === 'bootstrap' ? 'border-bottom-0' : ''].filter(Boolean).join(' ')}>
                    {columns.map(col => (
                      <td
                        key={col.key}
                        className={[styles.tableCell, col.cellClassName, detail ? 'pb-0' : ''].filter(Boolean).join(' ')}
                        style={{ textAlign: col.align, width: col.width, minWidth: col.minWidth, fontSize: resolvedFontSize.body, paddingBottom: detail ? '0' : undefined, borderBottom: detail ? 'none' : undefined }}
                      >
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                  {detail && (
                    <tr style={{ borderTop: 'none' }}>
                      <td
                        colSpan={columns.length}
                        className={[styles.rowDetail, effectiveRowDetailClassName].filter(Boolean).join(' ')}
                        style={{ fontSize: '0.6875rem', lineHeight: '1.25', paddingTop: '0', paddingBottom: '0.375rem', paddingLeft: '1.5rem', paddingRight: '1.5rem', borderTop: 'none' }}
                      >
                        {detail}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {displayData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className={styles.emptyState} style={{ fontSize: resolvedFontSize.body }} role="status">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
          {enableFooter && footerSummaryConfig.enabled && (
            <TableFooter
              columns={columns}
              summaries={summaries}
              uiFramework={uiFramework}
              styles={styles}
              showColumnSummaries={footerSummaryConfig.showColumnSummaries}
              fontSize={resolvedFontSize}
            />
          )}
        </table>
      </div>
      {enablePagination && (
        <div className={styles.pagination}>
          <span className={styles.paginationInfo}>
            {totalRows === 0 ? 'No results' : `Showing ${startRow}–${endRow} of ${totalRows}`}
          </span>
          <div className={styles.paginationControls}>
            <select
              className={styles.paginationSelect}
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>{size} / page</option>
              ))}
            </select>
            <button type="button" className={styles.paginationButton}
              onClick={() => handlePageChange(1)} disabled={currentPage === 1} aria-label="First page">
              <IconChevronsLeft />
            </button>
            <button type="button" className={styles.paginationButton}
              onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
              <IconChevronLeft />
            </button>
            <PageNumbers currentPage={currentPage} totalPages={totalPages}
              onPageChange={handlePageChange} styles={styles} />
            <button type="button" className={styles.paginationButton}
              onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
              <IconChevronRight />
            </button>
            <button type="button" className={styles.paginationButton}
              onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} aria-label="Last page">
              <IconChevronsRight />
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

function PageNumbers({ currentPage, totalPages, onPageChange, styles }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const rangeStart = Math.max(2, currentPage - delta);
  const rangeEnd = Math.min(totalPages - 1, currentPage + delta);

  pages.push(1);
  if (rangeStart > 2) pages.push('ellipsis-start');
  for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);
  if (rangeEnd < totalPages - 1) pages.push('ellipsis-end');
  if (totalPages > 1) pages.push(totalPages);

  return (
    <>
      {pages.map(p =>
        typeof p === 'string' ? (
          <span key={p} style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#9CA3AF' }} aria-hidden="true">&hellip;</span>
        ) : (
          <button
            key={p}
            type="button"
            className={p === currentPage ? styles.paginationButtonActive : styles.paginationButton}
            onClick={() => onPageChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}
    </>
  );
}

function IconChevronLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconChevronsLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 12L4 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M13 12L9 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconChevronsRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}