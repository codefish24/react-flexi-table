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

export function useTableData(
  data,
  columns,
  {
    enableSorting = true,
    enableFiltering = false,
    enableGlobalSearch = true,
    enablePagination = true,
    defaultPageSize = 10,
    // Optional change callbacks — useful for server-side data / external state
    onSortChange,
    onFilterChange,
    onGlobalSearchChange,
    onPageChange,
    onPageSizeChange,
  } = {},
) {
  const [sortConfig, setSortConfig] = useState(null);
  const [filters, setFilters] = useState({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize ?? 10);

  // Keep internal pageSize in sync when the defaultPageSize prop changes
  useEffect(() => {
    if (defaultPageSize != null && defaultPageSize > 0) {
      setPageSize(defaultPageSize);
    }
  }, [defaultPageSize]);

  const handleSort = (key) => {
    if (!enableSorting) return;
    // Same key toggles asc → desc → clear; a different key starts fresh asc
    const next = sortConfig?.key === key
      ? (sortConfig.direction === 'asc' ? { key, direction: 'desc' } : null)
      : { key, direction: 'asc' };
    setSortConfig(next);
    onSortChange?.(key, next?.direction ?? null);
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
  };

  const updateGlobalSearch = (value) => {
    setGlobalSearch(value);
    onGlobalSearchChange?.(value);
  };

  // Build a lookup of filterType per column key
  const colFilterTypeMap = useMemo(() => {
    const map = {};
    columns.forEach(col => { map[col.key] = col.filterType || 'text'; });
    return map;
  }, [columns]);

  // Full filtered + sorted data — used for summaries and pagination count
  const processedData = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    let result = [...source];
    if (enableGlobalSearch && globalSearch.trim()) {
      const term = globalSearch.toLowerCase();
      result = result.filter(row => columns.some(col => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(term);
      }));
    }
    if (enableFiltering) {
      Object.entries(filters).forEach(([key, filterVal]) => {
        if (!filterVal && filterVal !== 0) return;
        const filterType = colFilterTypeMap[key] || 'text';
        result = result.filter(row => {
          const rowVal = row[key];
          if (rowVal == null) return false;
          switch (filterType) {
            case 'select':
              return String(rowVal) === String(filterVal);
            case 'boolean':
              if (filterVal === 'true') return rowVal === true || rowVal === 'true' || rowVal === 1;
              if (filterVal === 'false') return rowVal === false || rowVal === 'false' || rowVal === 0;
              return true;
            case 'number':
              return Number(rowVal) === Number(filterVal);
            case 'date':
              return String(rowVal).startsWith(String(filterVal));
            case 'daterange': {
              const rowDate = new Date(rowVal);
              if (isNaN(rowDate)) return false;
              if (filterVal.from && new Date(rowVal) < new Date(filterVal.from)) return false;
              if (filterVal.to && new Date(rowVal) > new Date(filterVal.to + 'T23:59:59')) return false;
              return true;
            }
            case 'text':
            default:
              return String(rowVal).toLowerCase().includes(String(filterVal).toLowerCase());
          }
        });
      });
    }
    if (sortConfig && enableSorting) {
      result.sort((a, b) => compareValues(a[sortConfig.key], b[sortConfig.key], sortConfig.direction));
    }
    return result;
  }, [data, sortConfig, filters, globalSearch, columns, enableSorting, enableFiltering, enableGlobalSearch, colFilterTypeMap]);

  // Reset to page 1 whenever filters, search, or source data change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, globalSearch, data]);

  const totalRows = processedData.length;
  const totalPages = enablePagination && pageSize > 0 ? Math.max(1, Math.ceil(totalRows / pageSize)) : 1;
  const safePage = Math.min(currentPage, totalPages);

  // Paginated slice for table body rendering
  const displayData = useMemo(() => {
    if (!enablePagination) return processedData;
    const start = (safePage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, enablePagination, safePage, pageSize]);

  const handlePageChange = (page) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
    onPageChange?.(clamped);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
    onPageSizeChange?.(size);
  };

  return {
    processedData,       // full filtered+sorted data (for footer summaries)
    displayData,         // paginated slice (for table body)
    totalRows,
    totalPages,
    currentPage: safePage,
    pageSize,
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
