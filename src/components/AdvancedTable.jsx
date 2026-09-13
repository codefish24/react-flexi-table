import React, { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import { useTableData } from '../hooks/useTableData';
import { TableHeader } from './TableHeader';
import { TableFooter } from './TableFooter';
import { Pagination } from './Pagination';
import { isDev } from '../utils/isDev';
import { resolveFontSize } from '../utils/fontSize';
import { getFrameworkStyles } from '../styles/frameworkStyles';

/** Default expand/collapse chevron — rotates 90° when expanded */
const DefaultExpandIcon = ({ expanded }) => (
  <svg
    width="14" height="14" viewBox="0 0 16 16" fill="none"
    style={{
      transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
      transition: 'transform 0.15s ease',
      flexShrink: 0,
    }}
    aria-hidden="true"
  >
    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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
  paginationMode = 'client',       // 'client' slices data locally; 'server' trusts data as the current page
  totalRows: totalRowsProp,        // authoritative count in server mode (omit when unknown)
  showFirstPageButton = true,      // default: first-page button ON
  showLastPageButton = true,       // default: last-page button ON
  defaultSortDirection = 'asc',    // default sort direction when a column becomes active
  hideSortIcons = false,           // hide sort arrows on inactive columns
  sortIcon,                        // custom sort icon — ReactNode or ({ direction, active }) => ReactNode
  uiFramework = 'tailwind',
  fontFamily = 'font-inter',
  fontSize = 'md',                 // 'sm' | 'md' | 'lg' | { wrapper, header, body }
  getRowKey,
  globalSearchPlaceholder = 'Search...',
  footerSummaryConfig = { showColumnSummaries: true },
  showRowDetail,                   // default: row detail OFF
  rowDetailKey,                    // default: 'detail' field (resolved below)
  getRowDetail,                    // custom row detail renderer
  rowDetailClassName,              // custom row detail class
  // Row selection
  enableRowSelection = false,      // default: row selection OFF
  selectedRowKeys,                 // controlled selection keys (optional)
  onSelectionChange,               // (keys) => void
  // Collapsible rows
  enableCollapsible = false,       // default: collapsible OFF
  childrenKey = 'children',        // field name for child rows in data
  getRowChildren,                  // custom function: (row) => row[]
  expandedRowKeys,                 // controlled expanded keys (optional)
  onExpandChange,                  // (expandedKeys) => void
  defaultExpandedKeys = [],        // initial expanded keys (uncontrolled mode)
  expandIcon,                      // custom expand/collapse icon — ReactNode or ({ expanded }) => ReactNode
  indentSize = 24,                 // pixels per nesting level
  maxNestingDepth,                 // optional: max nesting levels to render
  // Change callbacks (for server-side data / external state)
  onSortChange,
  onFilterChange,
  onGlobalSearchChange,
  onPageChange,
  onPageSizeChange,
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

  // Footer shows if either footerSummaryConfig.enabled (explicit) or the legacy
  // enableFooter prop is set — the two no longer need to be passed together.
  const footerEnabled = footerSummaryConfig.enabled ?? enableFooter;

  // Warn once in dev if old subtitle props are used
  const _subtitleWarned = useRef(false);
  useEffect(() => {
    if (!isDev() || _subtitleWarned.current) return;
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
    if (!isDev() || _starShown.current) return;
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
    hasNextPage,
    handlePageChange,
    handlePageSizeChange,
    sortConfig,
    filters,
    globalSearch,
    handleSort,
    handleFilter,
    setGlobalSearch,
  } = useTableData(tableData, columns, {
    enableSorting,
    enableFiltering,
    enableGlobalSearch,
    enablePagination,
    defaultPageSize,
    defaultSortDirection,
    paginationMode,
    totalRows: totalRowsProp,
    enableCollapsible,
    childrenKey,
    getRowChildren,
    onSortChange,
    onFilterChange,
    onGlobalSearchChange,
    onPageChange,
    onPageSizeChange,
  });

  // Summaries computed over full filtered data, not just the current page
  const summaries = useMemo(() => {
    const result = {};
    columns.forEach(col => {
      if (col.footerSummary) result[col.key] = col.footerSummary(processedData);
    });
    return result;
  }, [columns, processedData]);

  const styles = useMemo(
    () => getFrameworkStyles(uiFramework, fontFamily),
    [uiFramework, fontFamily],
  );

  // `fallbackPath` lets tree children build structural keys (`parent.siblingIndex`)
  // that stay stable when sibling branches expand/collapse
  const resolveRowKey = useCallback((row, idx, fallbackPath) => {
    if (typeof getRowKey === 'function') return getRowKey(row, idx);
    if (row?.id != null) return row.id;
    return `${fallbackPath ?? idx}-${columns.map((col) => row?.[col.key]).join('|')}`;
  }, [getRowKey, columns]);

  // Resolve row detail
  const resolveRowDetail = (row) => {
    if (!effectiveShowRowDetail) return null;

    // Priority: getRowDetail function > rowDetailKey field
    if (typeof effectiveGetRowDetail === 'function') {
      return effectiveGetRowDetail(row);
    }

    return row?.[effectiveRowDetailKey] || null;
  };

  // ── Collapsible rows ────────────────────────────────────────────────────────
  const [internalExpandedKeys, setInternalExpandedKeys] = useState(defaultExpandedKeys);
  const expandedKeys = expandedRowKeys ?? internalExpandedKeys;
  const expandedKeysSet = useMemo(() => new Set(expandedKeys), [expandedKeys]);

  /** Get children from a row — custom function wins, then childrenKey field */
  const getChildrenOf = useCallback((row) => {
    if (typeof getRowChildren === 'function') return getRowChildren(row);
    return row?.[childrenKey] || null;
  }, [getRowChildren, childrenKey]);

  const toggleExpand = useCallback((key) => {
    const next = new Set(expandedKeys);
    if (next.has(key)) next.delete(key); else next.add(key);
    const nextArr = [...next];
    setInternalExpandedKeys(nextArr);
    onExpandChange?.(nextArr);
  }, [expandedKeys, onExpandChange]);

  /** Flatten tree data into a display list with depth info, respecting expanded
   *  state. Returns [{ row, depth, rowKey, hasChildren }] in display order.
   *  Child keys fall back to a structural path (stable across sibling
   *  expand/collapse); cycles in the data are cut at the first repeated key. */
  const flattenTree = useCallback((rows) => {
    if (!enableCollapsible) return [];
    const result = [];
    const walk = (currentRows, depth, path, ancestors) => {
      if (!Array.isArray(currentRows)) return;
      if (maxNestingDepth != null && depth > maxNestingDepth) return;
      currentRows.forEach((row, localIdx) => {
        const rowKey = resolveRowKey(row, result.length, `${path}${localIdx}`);
        if (ancestors.has(rowKey)) return; // cycle guard — never recurse into a row twice
        const children = getChildrenOf(row);
        // Children past maxNestingDepth can never render — don't offer a toggle
        const canExpand = maxNestingDepth == null || depth < maxNestingDepth;
        const hasChildren = canExpand && Array.isArray(children) && children.length > 0;
        result.push({ row, depth, rowKey, hasChildren });
        if (hasChildren && expandedKeysSet.has(rowKey)) {
          ancestors.add(rowKey);
          walk(children, depth + 1, `${path}${localIdx}.`, ancestors);
          ancestors.delete(rowKey);
        }
      });
    };
    walk(rows, 0, '', new Set());
    return result;
  }, [enableCollapsible, getChildrenOf, expandedKeysSet, resolveRowKey, maxNestingDepth]);

  // Rows to render in the body: the flattened tree when collapsible, otherwise
  // the paginated slice — wrapped uniformly so selection and rendering share
  // one code path. displayData is the top-level paginated slice.
  const bodyRows = useMemo(() => {
    if (enableCollapsible) return flattenTree(displayData);
    return displayData.map((row, idx) => ({
      row,
      depth: 0,
      rowKey: resolveRowKey(row, idx),
      hasChildren: false,
    }));
  }, [enableCollapsible, flattenTree, displayData, resolveRowKey]);

  // ── Row selection ───────────────────────────────────────────────────────────
  const [internalSelectedKeys, setInternalSelectedKeys] = useState([]);
  const selectedKeys = selectedRowKeys ?? internalSelectedKeys;
  const selectedKeysSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const commitSelection = (next) => {
    setInternalSelectedKeys(next);
    onSelectionChange?.(next);
  };

  const toggleRowSelection = (key) => {
    const next = new Set(selectedKeys);
    if (next.has(key)) next.delete(key); else next.add(key);
    commitSelection([...next]);
  };

  // Select-all covers every row on screen — including expanded child rows
  const toggleSelectAll = (checked) => {
    const next = new Set(selectedKeys);
    bodyRows.forEach(({ rowKey }) => (checked ? next.add(rowKey) : next.delete(rowKey)));
    commitSelection([...next]);
  };

  const allSelected = bodyRows.length > 0 &&
    bodyRows.every(({ rowKey }) => selectedKeysSet.has(rowKey));
  const someSelected = bodyRows.some(({ rowKey }) => selectedKeysSet.has(rowKey));

  // Prepend an expand/collapse column when collapsible is enabled
  const collapsibleColumns = useMemo(() => {
    if (!enableCollapsible) return columns;
    return [
      { key: '__expand__', title: '', width: 40, headerCase: 'none', sortable: false, expandColumn: true },
      ...columns,
    ];
  }, [enableCollapsible, columns]);

  // Prepend a narrow selection column when row selection is enabled
  const renderedColumns = useMemo(() => {
    if (!enableRowSelection) return collapsibleColumns;
    return [
      { key: '__selection__', title: '', width: 44, headerCase: 'none', sortable: false, selectionColumn: true },
      ...collapsibleColumns,
    ];
  }, [enableRowSelection, collapsibleColumns]);

  // Row range shown in the pagination bar. Works with pageSize -1 ("all rows")
  // and server mode (offset is derived from page * pageSize, not local slicing).
  // An empty page reports 0–0 ("No results"), never a phantom range.
  const pageOffset = pageSize === -1 ? 0 : (currentPage - 1) * pageSize;
  const startRow = displayData.length === 0 ? 0 : pageOffset + 1;
  const rawEndRow = pageOffset + displayData.length;
  const endRow = displayData.length === 0
    ? 0
    : totalRows != null
      ? Math.min(rawEndRow, totalRows)
      : rawEndRow;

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
            <input type="search" className={styles.searchInput} placeholder={globalSearchPlaceholder}
                   aria-label={globalSearchPlaceholder}
                   value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} />
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={styles.table}>
          <TableHeader columns={renderedColumns} sortConfig={sortConfig} filters={filters}
                       enableSorting={enableSorting} enableFiltering={enableFiltering}
                       onSort={handleSort} onFilter={handleFilter} uiFramework={uiFramework} styles={styles}
                       fontSize={resolvedFontSize}
                       enableRowSelection={enableRowSelection}
                       allSelected={allSelected}
                       someSelected={someSelected}
                       onToggleSelectAll={toggleSelectAll}
                       totalRows={totalRows}
                       hideSortIcons={hideSortIcons}
                       globalSortIcon={sortIcon} />
          <tbody>
            {bodyRows.map(({ row, depth, rowKey, hasChildren }, displayIdx) => {
              const detail = resolveRowDetail(row);
              const isExpanded = expandedKeysSet.has(rowKey);
              return (
                <React.Fragment key={rowKey}>
                  <tr className={[
                    styles.tableRow,
                    selectedKeysSet.has(rowKey) ? styles.selectedRow : '',
                    detail && uiFramework === 'bootstrap' ? 'border-bottom-0' : '',
                  ].filter(Boolean).join(' ')}>
                    {enableRowSelection && (
                      <td className={styles.selectionCell}>
                        <input
                          type="checkbox"
                          className={styles.selectionCheckbox}
                          checked={selectedKeysSet.has(rowKey)}
                          onChange={() => toggleRowSelection(rowKey)}
                          aria-label={`Select row ${displayIdx + 1}`}
                        />
                      </td>
                    )}
                    {enableCollapsible && (
                      <td
                        className={[styles.tableCell, 'rft-expand-cell'].filter(Boolean).join(' ')}
                        style={{ width: 40, textAlign: 'center', padding: 0 }}
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() => toggleExpand(rowKey)}
                            className="rft-expand-toggle"
                            aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                            aria-expanded={isExpanded}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '0.5rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'inherit',
                              lineHeight: 1,
                            }}
                          >
                            {typeof expandIcon === 'function'
                              ? expandIcon({ expanded: isExpanded })
                              : expandIcon || <DefaultExpandIcon expanded={isExpanded} />}
                          </button>
                        ) : null}
                      </td>
                    )}
                    {columns.map((col, colIdx) => (
                      <td
                        key={col.key}
                        className={[styles.tableCell, col.cellClassName, detail ? 'pb-0' : ''].filter(Boolean).join(' ')}
                        style={{
                          textAlign: col.align,
                          width: col.width,
                          minWidth: col.minWidth,
                          fontSize: resolvedFontSize.body,
                          paddingLeft: colIdx === 0 && depth > 0
                            ? `${(depth * indentSize) + 12}px`
                            : undefined,
                          paddingBottom: detail ? '0' : undefined,
                          borderBottom: detail ? 'none' : undefined,
                        }}
                      >
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                  {detail && (
                    <tr style={{ borderTop: 'none' }}>
                      <td
                        colSpan={renderedColumns.length}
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
                <td colSpan={renderedColumns.length} className={styles.emptyState} style={{ fontSize: resolvedFontSize.body }} role="status">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
          {footerEnabled && processedData.length > 0 && (
            <TableFooter
              columns={renderedColumns}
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
        <Pagination
          totalRows={totalRows}
          startRow={startRow}
          endRow={endRow}
          currentPage={currentPage}
          totalPages={totalPages}
          hasNextPage={hasNextPage}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          showFirstPageButton={showFirstPageButton}
          showLastPageButton={showLastPageButton}
          styles={styles}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
      </div>
    </div>
  );
}
