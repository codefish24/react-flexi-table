import React, { useEffect, useRef } from 'react';

function FilterInput({ col, filters, onFilter, styles }) {
  const type = col.filterType || 'text';
  const val = filters[col.key];
  const inputBase = styles.filterInput;

  const handleChange = (value) => onFilter(col.key, value);

  if (type === 'select') {
    return (
      <select
        className={inputBase}
        aria-label={`Filter ${col.title}`}
        value={val || ''}
        onChange={(e) => handleChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
      >
        <option value="">All</option>
        {(col.filterOptions || []).map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  if (type === 'boolean') {
    return (
      <select
        className={inputBase}
        aria-label={`Filter ${col.title}`}
        value={val || ''}
        onChange={(e) => handleChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
      >
        <option value="">All</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    );
  }

  if (type === 'number') {
    return (
      <input
        type="number"
        className={inputBase}
        placeholder={`Filter ${col.title}`}
        aria-label={`Filter ${col.title}`}
        value={val || ''}
        onChange={(e) => handleChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }

  if (type === 'date') {
    return (
      <input
        type="date"
        className={inputBase}
        aria-label={`Filter ${col.title}`}
        value={val || ''}
        onChange={(e) => handleChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }

  if (type === 'daterange') {
    const from = val?.from || '';
    const to = val?.to || '';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }} onClick={(e) => e.stopPropagation()}>
        <input
          type="date"
          className={inputBase}
          aria-label={`${col.title} from`}
          value={from}
          onChange={(e) => handleChange({ from: e.target.value, to })}
        />
        <input
          type="date"
          className={inputBase}
          aria-label={`${col.title} to`}
          value={to}
          onChange={(e) => handleChange({ from, to: e.target.value })}
        />
      </div>
    );
  }

  // default: text
  return (
    <input
      type="text"
      className={inputBase}
      placeholder={`Filter ${col.title}`}
      aria-label={`Filter ${col.title}`}
      value={val || ''}
      onChange={(e) => handleChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

function transformCase(text, caseType) {
  // Titles may be omitted or passed as React nodes — render those untouched
  if (typeof text !== 'string') return text ?? '';
  switch (caseType) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\w\S*/g, (txt) =>
        txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
      );
    case 'sentence':
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    case 'none':
      return text;
    default:
      return text.toUpperCase();
  }
}

function SelectAllCheckbox({ allSelected, someSelected, onToggleSelectAll, styles, totalRows }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = someSelected && !allSelected;
  }, [someSelected, allSelected]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className={styles.selectionCheckbox}
      checked={allSelected}
      disabled={totalRows === 0}
      onChange={(e) => onToggleSelectAll(e.target.checked)}
      aria-label="Select all rows"
    />
  );
}

export function TableHeader({
  columns, sortConfig, filters, enableSorting, enableFiltering,
  onSort, onFilter, uiFramework, styles, fontSize,
  enableRowSelection, allSelected, someSelected, onToggleSelectAll, totalRows,
  hideSortIcons, globalSortIcon,
}) {
  const getAriaSort = (columnKey, sortable) => {
    if (!enableSorting || !sortable) return 'none';
    if (sortConfig?.key !== columnKey) return 'none';
    return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
  };

  // Resolve the icon for a given column — column.sortIcon > globalSortIcon > default SVG
  const getSortIcon = (col) => {
    if (!enableSorting) return null;
    const key = col.key;
    const isActive = sortConfig?.key === key;
    const direction = isActive ? sortConfig.direction : null;
    const active = isActive;

    // Column-level: hide when inactive and hideSortIcon is set
    if (col.hideSortIcon && !active) return null;
    // Global-level: hide when inactive and hideSortIcons is set
    if (hideSortIcons && !active) return null;

    // Column-level custom icon takes precedence
    const icon = col.sortIcon ?? globalSortIcon;
    if (icon) {
      const rendered = typeof icon === 'function' ? icon({ direction, active }) : icon;
      return <span className={styles.sortIcon} aria-hidden="true">{rendered}</span>;
    }

    // Default dual-arrow SVG
    const isAsc = active && direction === 'asc';
    const isDesc = active && direction === 'desc';
    return (
      <span className={styles.sortIcon} aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 12 16" fill="none">
          <path d="M6 1L10 6H2L6 1Z" fill={isAsc ? '#3B82F6' : '#CBD5E1'} />
          <path d="M6 15L2 10H10L6 15Z" fill={isDesc ? '#3B82F6' : '#CBD5E1'} />
        </svg>
      </span>
    );
  };

  const thClass = styles.thCell || styles.tableCell;
  const headerFontSize = fontSize?.header;

  return (
    <thead className={uiFramework === 'tailwind' ? styles.tableHeader : ''}>
      <tr>
        {columns.map(col => {
          // Expand-gutter column — narrow with no padding so it lines up with
          // the hand-rendered expand cells in the body
          if (col.expandColumn) {
            return (
              <th key={col.key} scope="col" className={thClass} style={{ width: col.width, padding: 0 }} />
            );
          }

          // Row-selection column (rendered first when enableRowSelection)
          if (col.selectionColumn) {
            return (
              <th key={col.key} scope="col" className={thClass} style={{ width: col.width }}>
                <SelectAllCheckbox
                  allSelected={allSelected}
                  someSelected={someSelected}
                  onToggleSelectAll={onToggleSelectAll}
                  styles={styles}
                  totalRows={totalRows}
                />
              </th>
            );
          }

          const sortable = col.sortable !== false;
          const headerText = transformCase(col.title, col.headerCase);
          return (
            <th
              key={col.key}
              className={[thClass, col.headerClassName].filter(Boolean).join(' ')}
              scope="col"
              aria-sort={getAriaSort(col.key, sortable)}
              style={{ textAlign: col.align, width: col.width, minWidth: col.minWidth, fontSize: headerFontSize }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {enableSorting && sortable ? (
                  <button
                    type="button"
                    className={styles.sortButton}
                    onClick={() => onSort(col.key)}
                    aria-label={`Sort by ${col.title}`}
                  >
                    {headerText}
                    {getSortIcon(col)}
                  </button>
                ) : (
                  <span>{headerText}</span>
                )}
                {enableFiltering && col.filterable === true && (
                  <FilterInput col={col} filters={filters} onFilter={onFilter} styles={styles} />
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
