import { useState, useMemo, useEffect } from 'react';

function compareValues(aVal, bVal, direction) {
  const directionMultiplier = direction === 'asc' ? 1 : -1;

  if (aVal == null && bVal == null) return 0;
  if (aVal == null) return 1 * directionMultiplier;
  if (bVal == null) return -1 * directionMultiplier;

  if (typeof aVal === 'number' && typeof bVal === 'number') {
    return (aVal - bVal) * directionMultiplier;
  }

  return String(aVal).localeCompare(String(bVal), undefined, {
    numeric: true,
    sensitivity: 'base',
  }) * directionMultiplier;
}

// -1 means "show all rows"; anything else must be a positive number.
// Guards against pageSize 0 producing Infinity totals or NaN slices.
function normalizePageSize(size) {
  if (size === -1) return -1;
  return Number.isFinite(size) && size > 0 ? size : 10;
}

export function useTableData(
  data,
  columns,
  {
    enableSorting = true,
    enableFiltering = false,
    enableGlobalSearch = true,
    enablePagination = true,
    defaultPageSize = 10,
    defaultSortDirection = 'asc',
    paginationMode = 'client',
    totalRows: totalRowsProp,
    // Tree shape — lets search/filters match child rows in collapsible mode
    enableCollapsible = false,
    childrenKey = 'children',
    getRowChildren,
    // Optional change callbacks — useful for server-side data / external state
    onSortChange,
    onFilterChange,
    onGlobalSearchChange,
    onPageChange,
    onPageSizeChange,
  } = {},
) {
  // Build a lookup of column-specific defaults for filtering and sorting
  const colConfigMap = useMemo(() => {
    const map = {};
    columns.forEach(col => {
      map[col.key] = {
        filterType: col.filterType || 'text',
        sortDirection: col.sortDirection || defaultSortDirection,
      };
    });
    return map;
  }, [columns, defaultSortDirection]);

  const [sortConfig, setSortConfig] = useState(null);
  const [filters, setFilters] = useState({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(() => normalizePageSize(defaultPageSize));

  const isServerMode = paginationMode === 'server';

  // Keep internal pageSize in sync when the defaultPageSize prop changes
  useEffect(() => {
    if (defaultPageSize != null) {
      setPageSize(normalizePageSize(defaultPageSize));
    }
  }, [defaultPageSize]);

  const handleSort = (key) => {
    if (!enableSorting) return;
    const colDir = colConfigMap[key]?.sortDirection || 'asc';
    // Same key cycles: first direction → opposite → cleared. Each column starts
    // from its own default, so a desc-first column cycles desc → asc → cleared.
    let next;
    if (sortConfig?.key !== key) {
      next = { key, direction: colDir };
    } else if (sortConfig.direction === colDir) {
      next = { key, direction: colDir === 'asc' ? 'desc' : 'asc' };
    } else {
      next = null;
    }
    setSortConfig(next);
    onSortChange?.(key, next?.direction ?? null);
  };

  // Search/filter changes restart the result set — drop back to page 1 and tell
  // server-mode callers, so the info bar and the fetched page stay in sync
  const resetToFirstPage = () => {
    if (currentPage !== 1) {
      setCurrentPage(1);
      onPageChange?.(1);
    }
  };

  const handleFilter = (key, value) => {
    if (!enableFiltering) return;
    const next = { ...filters };
    // daterange value is an object { from, to }
    if (value !== null && typeof value === 'object') {
      if (!value.from && !value.to) {
        delete next[key];
      } else {
        next[key] = value;
      }
    } else {
      const normalizedValue = String(value ?? '').trim();
      if (!normalizedValue) {
        delete next[key];
      } else {
        next[key] = normalizedValue;
      }
    }
    setFilters(next);
    onFilterChange?.(next);
    resetToFirstPage();
  };

  const updateGlobalSearch = (value) => {
    setGlobalSearch(value);
    onGlobalSearchChange?.(value);
    resetToFirstPage();
  };

  // Full filtered + sorted data — used for summaries and pagination count.
  // Server mode passes `data` straight through: it is already the filtered and
  // sorted page the caller fetched.
  const processedData = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    if (isServerMode) return [...source];

    let result = [...source];
    const term = enableGlobalSearch ? globalSearch.trim().toLowerCase() : '';

    const matches = (row) => {
      if (term && !columns.some(col => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(term);
      })) {
        return false;
      }
      if (enableFiltering) {
        for (const [key, filterVal] of Object.entries(filters)) {
          if (!filterVal && filterVal !== 0) continue;
          const filterType = colConfigMap[key]?.filterType || 'text';
          const rowVal = row[key];
          if (rowVal == null) return false;
          let ok;
          switch (filterType) {
            case 'select':
              ok = String(rowVal) === String(filterVal);
              break;
            case 'boolean':
              if (filterVal === 'true') ok = rowVal === true || rowVal === 'true' || rowVal === 1;
              else if (filterVal === 'false') ok = rowVal === false || rowVal === 'false' || rowVal === 0;
              else ok = true;
              break;
            case 'number':
              ok = Number(rowVal) === Number(filterVal);
              break;
            case 'date':
              ok = String(rowVal).startsWith(String(filterVal));
              break;
            case 'daterange': {
              const rowDate = new Date(rowVal);
              if (isNaN(rowDate)) return false;
              ok = (!filterVal.from || new Date(rowVal) >= new Date(filterVal.from))
                && (!filterVal.to || new Date(rowVal) <= new Date(filterVal.to + 'T23:59:59'));
              break;
            }
            case 'text':
            default:
              ok = String(rowVal).toLowerCase().includes(String(filterVal).toLowerCase());
          }
          if (!ok) return false;
        }
      }
      return true;
    };

    // Tree-aware filter: keep rows that match themselves or have a matching
    // descendant, swapping in the filtered child arrays so only matching
    // branches render. (With a custom getRowChildren there is no field to
    // write back to, so matched parents keep their children untouched.)
    const filterTree = (rows) => rows.reduce((kept, row) => {
      const children = typeof getRowChildren === 'function'
        ? getRowChildren(row)
        : row?.[childrenKey] || null;
      const keptChildren = Array.isArray(children) ? filterTree(children) : null;
      if (matches(row) || (keptChildren && keptChildren.length > 0)) {
        kept.push(
          !getRowChildren && Array.isArray(children)
            ? { ...row, [childrenKey]: keptChildren }
            : row,
        );
      }
      return kept;
    }, []);

    const hasRowFilter =
      (enableGlobalSearch && term !== '') ||
      (enableFiltering && Object.keys(filters).length > 0);

    if (hasRowFilter) {
      result = enableCollapsible ? filterTree(result) : result.filter(matches);
    }

    if (sortConfig && enableSorting) {
      result.sort((a, b) => compareValues(a[sortConfig.key], b[sortConfig.key], sortConfig.direction));
    }
    return result;
  }, [data, sortConfig, filters, globalSearch, columns, enableSorting, enableFiltering, enableGlobalSearch, colConfigMap, isServerMode, enableCollapsible, childrenKey, getRowChildren]);

  // In client mode, new source data resets the page. In server mode, data
  // changes are the caller's refetches for the requested page — leave it alone.
  useEffect(() => {
    if (!isServerMode) setCurrentPage(1);
  }, [data, isServerMode]);

  // In server mode the caller supplies the authoritative row count via the
  // totalRows prop; null means the total is unknown ("Showing X–Y" only).
  // In client mode the count is always derived from the processed data.
  const totalRows = isServerMode
    ? (typeof totalRowsProp === 'number' && totalRowsProp >= 0 ? totalRowsProp : null)
    : processedData.length;

  // pageSize === -1 means "show all rows" on one page
  const isShowAll = pageSize === -1;
  const totalPages = !enablePagination || isShowAll
    ? 1
    : totalRows == null
      ? null // unknown total — next/last are driven by the hasNextPage heuristic
      : Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = totalPages != null
    ? Math.min(currentPage, totalPages)
    : Math.max(1, currentPage);

  // Paginated slice for table body rendering.
  // Server mode skips slicing — `data` is already the current page.
  const displayData = useMemo(() => {
    if (!enablePagination || isServerMode || isShowAll) return processedData;
    const start = (safePage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, enablePagination, isServerMode, isShowAll, safePage, pageSize]);

  // When the total is unknown, infer "more pages exist" from a full page of rows
  const hasNextPage = totalPages != null
    ? safePage < totalPages
    : enablePagination && displayData.length >= pageSize;

  const handlePageChange = (page) => {
    const clamped = totalPages != null
      ? Math.max(1, Math.min(page, totalPages))
      : Math.max(1, page);
    setCurrentPage(clamped);
    onPageChange?.(clamped);
  };

  const handlePageSizeChange = (size) => {
    const next = normalizePageSize(size);
    setPageSize(next);
    setCurrentPage(1);
    onPageSizeChange?.(next);
  };

  return {
    processedData,       // full filtered+sorted data (for footer summaries)
    displayData,         // paginated slice (for table body)
    totalRows,           // null when the server-side total is unknown
    totalPages,          // null when the server-side total is unknown
    currentPage: safePage,
    pageSize,
    hasNextPage,
    handlePageChange,
    handlePageSizeChange,
    sortConfig,
    filters,
    globalSearch,
    handleSort,
    handleFilter,
    setGlobalSearch: updateGlobalSearch,
  };
}
