import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { AdvancedTable } from './AdvancedTable';

const DATA = [
  { id: 1, name: 'Alice', age: 30, department: 'Engineering', salary: 50000, status: 'Active', detail: 'Notes for Alice' },
  { id: 2, name: 'Bob', age: 25, department: 'Design', salary: 40000, status: 'On Leave' },
  { id: 3, name: 'Carol', age: 35, department: 'Engineering', salary: 60000, status: 'Active', detail: 'Notes for Carol' },
];

const COLUMNS = [
  { key: 'id', title: '#', headerCase: 'none', width: 40 },
  { key: 'name', title: 'Name', headerCase: 'title' },
  { key: 'age', title: 'Age', headerCase: 'title', align: 'center' },
  { key: 'department', title: 'Department', headerCase: 'title', filterable: true, filterType: 'text' },
  {
    key: 'salary',
    title: 'Salary',
    align: 'right',
    footerSummary: (rows) => `Total ${rows.reduce((s, r) => s + r.salary, 0)}`,
  },
  { key: 'status', title: 'Status', headerCase: 'title' },
];

// Names in body rows, in rendered order (name cell is index 1)
const bodyNames = () => {
  const rows = screen.getAllByRole('row').slice(1);
  return rows.map((r) => within(r).getAllByRole('cell')[1].textContent);
};

describe('AdvancedTable', () => {
  it('renders headers (with headerCase) and all data rows', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} />);
    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('SALARY')).toBeTruthy(); // default headerCase: uppercase
    expect(screen.getByText('#')).toBeTruthy();       // headerCase: none
    expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']);
  });

  it('shows an empty state when there is no data', () => {
    render(<AdvancedTable data={[]} columns={COLUMNS} enablePagination={false} />);
    const empty = screen.getByRole('status');
    expect(empty.textContent).toContain('No data available');
  });

  it('filters rows through the global search box', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Alice' } });
    expect(screen.getByText('Alice')).toBeTruthy();
    expect(screen.queryByText('Bob')).toBeNull();
  });

  it('toggles sort asc → desc → cleared', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} />);
    const sort = () => fireEvent.click(screen.getByRole('button', { name: 'Sort by Age' }));

    sort();
    expect(bodyNames()).toEqual(['Bob', 'Alice', 'Carol']); // 25, 30, 35
    sort();
    expect(bodyNames()).toEqual(['Carol', 'Alice', 'Bob']); // 35, 30, 25
    sort();
    expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']); // cleared → original order
  });

  it('paginates with correct info text and page navigation', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} defaultPageSize={2} />);
    expect(screen.getByText('Showing 1–2 of 3')).toBeTruthy();
    expect(bodyNames()).toEqual(['Alice', 'Bob']);

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('Showing 3–3 of 3')).toBeTruthy();
    expect(bodyNames()).toEqual(['Carol']);
  });

  it('renders full-width row details when showRowDetail is on', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} showRowDetail />);
    expect(screen.getByText('Notes for Alice')).toBeTruthy();
    expect(screen.getByText('Notes for Carol')).toBeTruthy();
  });

  it('shows only rows with detail content', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} showRowDetail />);
    // Bob has no `detail` field → no extra row, no empty detail cell
    const detailRows = screen.getAllByText(/Notes for/);
    expect(detailRows).toHaveLength(2);
  });

  describe('row selection', () => {
    it('renders a select-all + per-row checkbox column', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} enableRowSelection />);
      expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBeTruthy();
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeTruthy();
      expect(screen.getByRole('checkbox', { name: 'Select row 3' })).toBeTruthy();
    });

    it('reports individual row selection through onSelectionChange', () => {
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          data={DATA}
          columns={COLUMNS}
          enablePagination={false}
          enableRowSelection
          onSelectionChange={onSelectionChange}
        />,
      );
      fireEvent.click(screen.getByRole('checkbox', { name: 'Select row 2' }));
      expect(onSelectionChange).toHaveBeenCalledWith([2]);
    });

    it('selects / deselects all rows on the current page from the header', () => {
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          data={DATA}
          columns={COLUMNS}
          enablePagination={false}
          enableRowSelection
          onSelectionChange={onSelectionChange}
        />,
      );
      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
      fireEvent.click(selectAll);
      expect(onSelectionChange).toHaveBeenLastCalledWith([1, 2, 3]);
      fireEvent.click(selectAll);
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    });

    it('respects controlled selectedRowKeys', () => {
      render(
        <AdvancedTable
          data={DATA}
          columns={COLUMNS}
          enablePagination={false}
          enableRowSelection
          selectedRowKeys={[1, 3]}
          onSelectionChange={vi.fn()}
        />,
      );
      expect(screen.getByRole('checkbox', { name: 'Select row 1' }).checked).toBe(true);
      expect(screen.getByRole('checkbox', { name: 'Select row 3' }).checked).toBe(true);
      expect(screen.getByRole('checkbox', { name: 'Select row 2' }).checked).toBe(false);
    });
  });

  describe('footer summaries', () => {
    it('renders summaries computed over all rows', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} enableFooter />);
      expect(screen.getByText('Total 150000')).toBeTruthy();
    });

    it('is hidden when the table is empty', () => {
      render(<AdvancedTable data={[]} columns={COLUMNS} enablePagination={false} enableFooter />);
      expect(screen.queryByText(/Total/)).toBeNull();
    });
  });

  it('filters a column when enableFiltering is on', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} enableFiltering />);
    fireEvent.change(screen.getByLabelText('Filter Department'), { target: { value: 'Design' } });
    expect(bodyNames()).toEqual(['Bob']);
  });

  it('renders under the bootstrap framework', () => {
    render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} uiFramework="bootstrap" />);
    expect(screen.getByText('Alice')).toBeTruthy();
    expect(screen.getByText('Name')).toBeTruthy();
  });
});
