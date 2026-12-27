import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTableData } from './useTableData';

const ROWS = [
  { id: 1, name: 'Zed', age: 30, salary: 50000, active: true, status: 'Active', joined: '2023-05-01' },
  { id: 2, name: 'alice', age: 25, salary: 40000, active: false, status: 'On Leave', joined: '2022-01-15' },
  { id: 3, name: 'Bob', age: 35, salary: 60000, active: true, status: 'Active', joined: '2024-11-20' },
  { id: 4, name: 'carol', age: 40, salary: 70000, active: true, status: 'Remote', joined: '2021-03-10' },
  { id: 5, name: 'Dana', age: 28, salary: 45000, active: false, status: 'Remote', joined: '2023-08-05' },
];

const COLUMNS = [
  { key: 'id', title: '#' },
  { key: 'name', title: 'Name' },
  { key: 'age', title: 'Age', filterType: 'number' },
  { key: 'salary', title: 'Salary' },
  { key: 'active', title: 'Active', filterType: 'boolean' },
  { key: 'status', title: 'Status', filterType: 'select', filterOptions: ['Active', 'On Leave', 'Remote'] },
  { key: 'joined', title: 'Joined', filterType: 'daterange' },
];

// Renders the hook with a stable signature so tests can re-render with new data
function setup(options = {}) {
  return renderHook(
    ({ data, columns, opts }) => useTableData(data, columns, opts),
    {
      initialProps: {
        data: options.data !== undefined ? options.data : ROWS,
        columns: options.columns !== undefined ? options.columns : COLUMNS,
        opts: options.opts ?? {},
      },
    },
  );
}

const ids = (result) => result.current.processedData.map((r) => r.id);

describe('useTableData — sorting', () => {
  it('starts with no sort applied', () => {
    const { result } = setup();
    expect(result.current.sortConfig).toBeNull();
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('toggles asc → desc → cleared on the same column', () => {
    const { result } = setup();
    act(() => result.current.handleSort('age'));
    expect(result.current.sortConfig).toEqual({ key: 'age', direction: 'asc' });
    expect(ids(result)).toEqual([2, 5, 1, 3, 4]);

    act(() => result.current.handleSort('age'));
    expect(result.current.sortConfig).toEqual({ key: 'age', direction: 'desc' });
    expect(ids(result)).toEqual([4, 3, 1, 5, 2]);

    act(() => result.current.handleSort('age'));
    expect(result.current.sortConfig).toBeNull();
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('switches the active column', () => {
    const { result } = setup();
    act(() => result.current.handleSort('age'));
    act(() => result.current.handleSort('name'));
    expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' });
    // case-insensitive: alice(2), Bob(3), carol(4), Dana(5), Zed(1)
    expect(ids(result)).toEqual([2, 3, 4, 5, 1]);
  });

  it('sorts numbers numerically, not lexicographically', () => {
    const { result } = setup();
    act(() => result.current.handleSort('salary'));
    expect(ids(result)).toEqual([2, 5, 1, 3, 4]);
  });

  it('sorts null values to the end in ascending order', () => {
    const nullRows = [
      { id: 1, val: 10 },
      { id: 2, val: null },
      { id: 3, val: 5 },
    ];
    const { result } = renderHook(
      ({ data, columns, opts }) => useTableData(data, columns, opts),
      { initialProps: { data: nullRows, columns: [{ key: 'val', title: 'Val' }], opts: {} } },
    );
    act(() => result.current.handleSort('val'));
    expect(ids(result)).toEqual([3, 1, 2]);
  });

  it('does not sort when enableSorting is false', () => {
    const { result } = setup({ opts: { enableSorting: false } });
    act(() => result.current.handleSort('age'));
    expect(result.current.sortConfig).toBeNull();
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('fires onSortChange with key and direction', () => {
    const onSortChange = vi.fn();
    const { result } = setup({ opts: { onSortChange } });
    act(() => result.current.handleSort('age'));
    expect(onSortChange).toHaveBeenCalledWith('age', 'asc');
    act(() => result.current.handleSort('age'));
    expect(onSortChange).toHaveBeenLastCalledWith('age', 'desc');
    act(() => result.current.handleSort('age'));
    expect(onSortChange).toHaveBeenLastCalledWith('age', null);
  });
});

describe('useTableData — column filters', () => {
  it('filters text by case-insensitive substring', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('name', 'a'));
    expect(ids(result)).toEqual([2, 4, 5]); // alice, carol, Dana
  });

  it('filters select by exact match', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('status', 'Remote'));
    expect(ids(result)).toEqual([4, 5]);
  });

  it('filters numbers by exact equality', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('age', '30'));
    expect(ids(result)).toEqual([1]);
  });

  it('filters booleans by truthy/falsy equality', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('active', 'true'));
    expect(ids(result)).toEqual([1, 3, 4]);
    act(() => result.current.handleFilter('active', 'false'));
    expect(ids(result)).toEqual([2, 5]);
  });

  it('filters a date range inclusively', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('joined', { from: '2023-01-01', to: '2023-12-31' }));
    expect(ids(result)).toEqual([1, 5]);
  });

  it('filters a single date by prefix match', () => {
    const dateColumns = [{ key: 'joined', title: 'Joined', filterType: 'date' }];
    const { result } = renderHook(
      ({ data, columns, opts }) => useTableData(data, columns, opts),
      { initialProps: { data: ROWS, columns: dateColumns, opts: { enableFiltering: true } } },
    );
    act(() => result.current.handleFilter('joined', '2023'));
    expect(ids(result)).toEqual([1, 5]);
  });

  it('ignores empty values (no filter applied)', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('name', '   '));
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not filter when enableFiltering is false', () => {
    const { result } = setup();
    act(() => result.current.handleFilter('status', 'Remote'));
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('fires onFilterChange with the new filter map', () => {
    const onFilterChange = vi.fn();
    const { result } = setup({ opts: { enableFiltering: true, onFilterChange } });
    act(() => result.current.handleFilter('status', 'Remote'));
    expect(onFilterChange).toHaveBeenCalledWith({ status: 'Remote' });
  });
});

describe('useTableData — global search', () => {
  it('searches across all columns, case-insensitively', () => {
    const { result } = setup();
    act(() => result.current.setGlobalSearch('DANA'));
    expect(ids(result)).toEqual([5]);
  });

  it('clears when the term is empty', () => {
    const { result } = setup();
    act(() => result.current.setGlobalSearch('zed'));
    expect(ids(result)).toEqual([1]);
    act(() => result.current.setGlobalSearch(''));
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not search when enableGlobalSearch is false', () => {
    const { result } = setup({ opts: { enableGlobalSearch: false } });
    act(() => result.current.setGlobalSearch('zed'));
    expect(ids(result)).toEqual([1, 2, 3, 4, 5]);
  });

  it('fires onGlobalSearchChange with the term', () => {
    const onGlobalSearchChange = vi.fn();
    const { result } = setup({ opts: { onGlobalSearchChange } });
    act(() => result.current.setGlobalSearch('zed'));
    expect(onGlobalSearchChange).toHaveBeenCalledWith('zed');
  });
});

describe('useTableData — pagination', () => {
  it('computes total pages and slices the current page', () => {
    const { result } = setup({ opts: { defaultPageSize: 2 } });
    expect(result.current.totalRows).toBe(5);
    expect(result.current.totalPages).toBe(3);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.displayData.map((r) => r.id)).toEqual([1, 2]);
  });

  it('changes pages', () => {
    const { result } = setup({ opts: { defaultPageSize: 2 } });
    act(() => result.current.handlePageChange(2));
    expect(result.current.currentPage).toBe(2);
    expect(result.current.displayData.map((r) => r.id)).toEqual([3, 4]);
    act(() => result.current.handlePageChange(3));
    expect(result.current.displayData.map((r) => r.id)).toEqual([5]);
  });

  it('clamps page numbers to valid bounds', () => {
    const { result } = setup({ opts: { defaultPageSize: 2 } });
    act(() => result.current.handlePageChange(99));
    expect(result.current.currentPage).toBe(3);
    act(() => result.current.handlePageChange(-5));
    expect(result.current.currentPage).toBe(1);
  });

  it('resets to page 1 when the page size changes', () => {
    const { result } = setup({ opts: { defaultPageSize: 2 } });
    act(() => result.current.handlePageChange(2));
    act(() => result.current.handlePageSizeChange(3));
    expect(result.current.pageSize).toBe(3);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(2);
  });

  it('resets to page 1 when a filter changes', () => {
    // 'a' matches alice/carol/Dana → 3 rows, still 2 pages at pageSize 2
    const { result } = setup({ opts: { defaultPageSize: 2, enableFiltering: true } });
    act(() => result.current.handlePageChange(2));
    expect(result.current.currentPage).toBe(2);
    act(() => result.current.handleFilter('name', 'a'));
    expect(result.current.currentPage).toBe(1);
  });

  it('resets to page 1 when source data changes', () => {
    const otherData = [
      { id: 10, name: 'X', age: 20 },
      { id: 11, name: 'Y', age: 30 },
      { id: 12, name: 'Z', age: 40 },
      { id: 13, name: 'W', age: 50 },
    ];
    const { result, rerender } = setup({ opts: { defaultPageSize: 2 } });
    act(() => result.current.handlePageChange(2));
    expect(result.current.currentPage).toBe(2);

    act(() => rerender({ data: otherData, columns: COLUMNS, opts: { defaultPageSize: 2 } }));
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalRows).toBe(4);
  });

  it('returns all rows when pagination is disabled', () => {
    const { result } = setup({ opts: { enablePagination: false } });
    expect(result.current.totalPages).toBe(1);
    expect(result.current.displayData).toHaveLength(5);
  });

  it('fires onPageChange and onPageSizeChange callbacks', () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const { result } = setup({ opts: { defaultPageSize: 2, onPageChange, onPageSizeChange } });
    act(() => result.current.handlePageChange(2));
    expect(onPageChange).toHaveBeenCalledWith(2);
    act(() => result.current.handlePageSizeChange(3));
    expect(onPageSizeChange).toHaveBeenCalledWith(3);
  });
});

describe('useTableData — edge cases', () => {
  it('handles an empty array', () => {
    const { result } = setup({ data: [] });
    expect(result.current.totalRows).toBe(0);
    expect(result.current.displayData).toEqual([]);
    expect(result.current.totalPages).toBe(1);
  });

  it('handles a null data response without crashing', () => {
    const { result } = setup({ data: null });
    expect(result.current.totalRows).toBe(0);
    expect(result.current.displayData).toEqual([]);
  });

  it('keeps null values at the bottom in both sort directions', () => {
    const data = [{ id: 1, age: null }, { id: 2, age: 20 }, { id: 3, age: 10 }];
    const { result } = setup({ data });
    act(() => result.current.handleSort('age'));
    expect(ids(result)).toEqual([3, 2, 1]);
    act(() => result.current.handleSort('age'));
    expect(ids(result)).toEqual([2, 3, 1]);
  });

  it('sorts Date objects chronologically', () => {
    const data = [
      { id: 1, joined: new Date(2024, 0, 1) },
      { id: 2, joined: new Date(2020, 0, 1) },
    ];
    const { result } = setup({ data, columns: [{ key: 'joined', title: 'Joined' }] });
    act(() => result.current.handleSort('joined'));
    expect(ids(result)).toEqual([2, 1]);
  });

  it('includes date-only rows on the daterange boundaries', () => {
    const { result } = setup({ opts: { enableFiltering: true } });
    act(() => result.current.handleFilter('joined', { from: '2023-05-01', to: '2023-08-05' }));
    expect(ids(result)).toEqual([1, 5]);
  });
});

describe('useTableData — tree filtering', () => {
  it('filters cyclic tree data without overflowing the stack', () => {
    const cyclic = { id: 1, name: 'Loop' };
    cyclic.children = [cyclic];
    const columns = [{ key: 'name', title: 'Name' }];
    const { result } = renderHook(
      ({ data, cols, opts }) => useTableData(data, cols, opts),
      {
        initialProps: {
          data: [cyclic],
          cols: columns,
          opts: { enableCollapsible: true },
        },
      },
    );
    act(() => result.current.setGlobalSearch('Loop'));
    expect(result.current.processedData).toHaveLength(1);
    expect(result.current.processedData[0].name).toBe('Loop');
    expect(result.current.processedData[0].children).toEqual([]);
  });

  it('sorts child rows within each level', () => {
    const data = [
      { id: 2, name: 'B', children: [{ id: 22, name: 'z' }, { id: 21, name: 'a' }] },
      { id: 1, name: 'A' },
    ];
    const { result } = setup({
      data,
      columns: [{ key: 'name', title: 'Name' }],
      opts: { enableCollapsible: true },
    });
    act(() => result.current.handleSort('name'));
    expect(ids(result)).toEqual([1, 2]);
    expect(result.current.processedData[1].children.map((r) => r.id)).toEqual([21, 22]);
  });
});
