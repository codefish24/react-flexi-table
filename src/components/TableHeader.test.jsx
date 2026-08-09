import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TableHeader } from './TableHeader';

const styles = {
  tableHeader: 'th-class',
  thCell: 'th-cell',
  sortButton: 'sort-btn',
  sortIcon: 'sort-icon',
  filterInput: 'filter-input',
  selectionCell: 'sel-cell',
  selectionCheckbox: 'sel-check',
};

const columns = [
  { key: 'name', title: 'Name', headerCase: 'title' },
  { key: 'age', title: 'Age', headerCase: 'title' },
  { key: 'dept', title: 'Dept', headerCase: 'title', filterable: true, filterType: 'text' },
];

const baseProps = {
  columns,
  sortConfig: null,
  filters: {},
  enableSorting: true,
  enableFiltering: false,
  onSort: vi.fn(),
  onFilter: vi.fn(),
  uiFramework: 'tailwind',
  styles,
  fontSize: { header: '12px' },
  enableRowSelection: false,
  allSelected: false,
  someSelected: false,
  onToggleSelectAll: vi.fn(),
  totalRows: 3,
};

describe('TableHeader', () => {
  it('renders transformed header text per headerCase', () => {
    render(<TableHeader {...baseProps} />);
    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('Age')).toBeTruthy();
    expect(screen.getByText('Dept')).toBeTruthy();
  });

  it('emits the sort key on sort-button click', () => {
    const onSort = vi.fn();
    render(<TableHeader {...baseProps} onSort={onSort} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sort by Age' }));
    expect(onSort).toHaveBeenCalledWith('age');
  });

  it('exposes aria-sort for the active sort column', () => {
    render(<TableHeader {...baseProps} sortConfig={{ key: 'age', direction: 'asc' }} />);
    const ageHeader = screen.getByRole('columnheader', { name: /Age/ });
    expect(ageHeader.getAttribute('aria-sort')).toBe('ascending');
  });

  it('exposes aria-sort="none" when sorting is disabled', () => {
    render(<TableHeader {...baseProps} enableSorting={false} sortConfig={{ key: 'age', direction: 'asc' }} />);
    const ageHeader = screen.getByRole('columnheader', { name: /Age/ });
    expect(ageHeader.getAttribute('aria-sort')).toBe('none');
  });

  it('renders a filter input for filterable columns and emits on change', () => {
    const onFilter = vi.fn();
    render(<TableHeader {...baseProps} enableFiltering onFilter={onFilter} />);
    const input = screen.getByLabelText('Filter Dept');
    fireEvent.change(input, { target: { value: 'Design' } });
    expect(onFilter).toHaveBeenCalledWith('dept', 'Design');
  });

  it('renders a select-all checkbox for the selection column', () => {
    const columnsWithSelection = [
      { key: '__selection__', title: '', width: 44, headerCase: 'none', sortable: false, selectionColumn: true },
      ...columns,
    ];
    const onToggleSelectAll = vi.fn();
    render(
      <TableHeader
        {...baseProps}
        columns={columnsWithSelection}
        enableRowSelection
        onToggleSelectAll={onToggleSelectAll}
      />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Select all rows' });
    expect(checkbox).toBeTruthy();
    fireEvent.click(checkbox);
    expect(onToggleSelectAll).toHaveBeenCalledWith(true);
  });

  it('marks the select-all checkbox indeterminate when only some rows are selected', () => {
    const columnsWithSelection = [
      { key: '__selection__', title: '', width: 44, headerCase: 'none', sortable: false, selectionColumn: true },
      ...columns,
    ];
    render(
      <TableHeader
        {...baseProps}
        columns={columnsWithSelection}
        enableRowSelection
        someSelected
        allSelected={false}
      />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Select all rows' });
    expect(checkbox.indeterminate).toBe(true);
  });
});
