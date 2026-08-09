import React, { useMemo, useEffect, useState, useRef } from 'react';
import { useTableData } from '../hooks/useTableData';
import { TableHeader } from './TableHeader';
import { TableFooter } from './TableFooter';
import { Pagination } from './Pagination';
import { isDev } from '../utils/isDev';
import { resolveFontSize } from '../utils/fontSize';
import { getFrameworkStyles } from '../styles/frameworkStyles';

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
  footerSummaryConfig = { showColumnSummaries: true },
  showRowDetail,                   // default: row detail OFF
  rowDetailKey,                    // default: 'detail' field (resolved below)
  getRowDetail,                    // custom row detail renderer
  rowDetailClassName,              // custom row detail class
  // Row selection
  enableRowSelection = false,      // default: row selection OFF
  selectedRowKeys,                 // controlled selection keys (optional)
  onSelectionChange,               // (keys) => void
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

  const toggleSelectAll = (checked) => {
    const pageKeys = displayData.map((row, idx) => resolveRowKey(row, idx));
    const next = new Set(selectedKeys);
    pageKeys.forEach(key => (checked ? next.add(key) : next.delete(key)));
    commitSelection([...next]);
  };

  const allSelected = displayData.length > 0 &&
    displayData.every((row, idx) => selectedKeysSet.has(resolveRowKey(row, idx)));
  const someSelected = displayData.some((row, idx) => selectedKeysSet.has(resolveRowKey(row, idx)));

  // Prepend a narrow selection column when row selection is enabled
  const renderedColumns = useMemo(() => {
    if (!enableRowSelection) return columns;
    return [
      { key: '__selection__', title: '', width: 44, headerCase: 'none', sortable: false, selectionColumn: true },
      ...columns,
    ];
  }, [enableRowSelection, columns]);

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
                       totalRows={totalRows} />
          <tbody>
            {displayData.map((row, idx) => {
              const rowKey = resolveRowKey(row, idx);
              const detail = resolveRowDetail(row);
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
                          aria-label={`Select row ${idx + 1}`}
                        />
                      </td>
                    )}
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
          {footerEnabled && totalRows > 0 && (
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
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          styles={styles}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
      </div>
    </div>
  );
}
