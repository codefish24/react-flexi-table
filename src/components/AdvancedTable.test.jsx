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
  it('warns when selection is enabled but rows have no stable key', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const noIds = DATA.map(({ id, ...rest }) => rest);
    render(<AdvancedTable data={noIds} columns={COLUMNS.slice(1)} enableRowSelection />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('getRowKey'));
    warn.mockRestore();
  });

  it('does not warn about row keys when getRowKey is provided', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const noIds = DATA.map(({ id, ...rest }) => rest);
    render(<AdvancedTable data={noIds} columns={COLUMNS.slice(1)} enableRowSelection getRowKey={(r) => r.name} />);
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('getRowKey'));
    warn.mockRestore();
  });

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

  describe('pagination options', () => {
    it('hides the first/last page buttons when disabled', () => {
      render(
        <AdvancedTable
          data={DATA} columns={COLUMNS} defaultPageSize={2}
          showFirstPageButton={false} showLastPageButton={false}
        />,
      );
      expect(screen.queryByRole('button', { name: 'First page' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Last page' })).toBeNull();
      // Prev/next still available
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeTruthy();
    });

    it('shows all rows when the -1 page size option is selected', () => {
      render(
        <AdvancedTable
          data={DATA} columns={COLUMNS} defaultPageSize={2}
          pageSizeOptions={[2, { value: -1, label: 'All' }]}
        />,
      );
      expect(bodyNames()).toEqual(['Alice', 'Bob']);
      fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '-1' } });
      expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']);
      expect(screen.getByText('Showing 1–3 of 3')).toBeTruthy();
    });

    it('supports custom labels on page size options', () => {
      render(
        <AdvancedTable
          data={DATA} columns={COLUMNS} defaultPageSize={2}
          pageSizeOptions={[{ value: 2, label: 'Two per page' }]}
        />,
      );
      const select = screen.getByLabelText('Rows per page');
      expect(within(select).getByRole('option', { name: 'Two per page' })).toBeTruthy();
      expect(select.options).toHaveLength(1);
      expect(select.options[0].value).toBe('2');
    });

    it('drops page size options without a value instead of producing NaN', () => {
      render(
        <AdvancedTable
          data={DATA} columns={COLUMNS} defaultPageSize={2}
          pageSizeOptions={[5, { label: 'All' }]}
        />,
      );
      const select = screen.getByLabelText('Rows per page');
      expect([...select.options].map((o) => o.value)).toEqual(['5', '2']);
      expect(screen.queryByRole('option', { name: 'All' })).toBeNull();
      expect(bodyNames()).toEqual(['Alice', 'Bob']);
    });

    it('falls back to a usable page size when defaultPageSize is 0', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} defaultPageSize={0} />);
      expect(screen.queryByText(/Infinity/)).toBeNull();
      // Falls back to 10/page → all rows on one page
      expect(screen.getByLabelText('Rows per page').value).toBe('10');
      expect(within(screen.getByLabelText('Rows per page')).getByRole('option', { name: '10 / page' })).toBeTruthy();
      expect(screen.getByText('Showing 1–3 of 3')).toBeTruthy();
      expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']);
    });
  });

  describe('server-side pagination', () => {
    const PAGE_ONE = [DATA[0], DATA[1]];

    it('does not slice data and shows the authoritative total', () => {
      const onPageChange = vi.fn();
      render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" totalRows={3} defaultPageSize={2}
          onPageChange={onPageChange}
        />,
      );
      expect(bodyNames()).toEqual(['Alice', 'Bob']);
      expect(screen.getByText('Showing 1–2 of 3')).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
      expect(onPageChange).toHaveBeenCalledWith(2);
      // Data isn't refetched here, so the stale page-1 rows still render,
      // but the info bar reflects page 2 and next is disabled (last page)
      expect(screen.getByText('Showing 3–3 of 3')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(true);
    });

    it('hides "of N" when the total is unknown and infers the last page', () => {
      const { rerender } = render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" defaultPageSize={2}
        />,
      );
      expect(screen.getByText('Showing 1–2')).toBeTruthy();
      expect(screen.queryByText(/Showing .* of /)).toBeNull();
      // Full page of rows → next is enabled; last-page button hidden (no known total)
      expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(false);
      expect(screen.queryByRole('button', { name: 'Last page' })).toBeNull();

      // A partial page is inferred to be the last page → next is disabled
      rerender(
        <AdvancedTable
          data={[DATA[0]]} columns={COLUMNS}
          paginationMode="server" defaultPageSize={2}
        />,
      );
      expect(screen.getByText('Showing 1–1')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(true);
    });

    it('keeps the current page when refetched data arrives', () => {
      const { rerender } = render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" totalRows={6} defaultPageSize={2}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

      // Caller refetches page 2 → new data identity must not reset to page 1
      rerender(
        <AdvancedTable
          data={[DATA[2], DATA[0]]} columns={COLUMNS}
          paginationMode="server" totalRows={6} defaultPageSize={2}
        />,
      );
      expect(screen.getByText('Showing 3–4 of 6')).toBeTruthy();
    });

    it('leaves rows untouched when searching — the caller refetches', () => {
      const onGlobalSearchChange = vi.fn();
      render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" totalRows={3} defaultPageSize={2}
          onGlobalSearchChange={onGlobalSearchChange}
        />,
      );
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Alice' } });
      // NOT filtered locally — "Bob" must survive because data is the server's page
      expect(bodyNames()).toEqual(['Alice', 'Bob']);
      expect(onGlobalSearchChange).toHaveBeenCalledWith('Alice');
    });

    it('fires onPageChange(1) when search resets a later page', () => {
      const onPageChange = vi.fn();
      render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" totalRows={3} defaultPageSize={2}
          onPageChange={onPageChange}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
      onPageChange.mockClear();

      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'x' } });
      expect(onPageChange).toHaveBeenCalledWith(1);
    });

    it('shows "No results" instead of a phantom range on an empty server page', () => {
      const { rerender } = render(
        <AdvancedTable
          data={PAGE_ONE} columns={COLUMNS}
          paginationMode="server" totalRows={3} defaultPageSize={2}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
      // Server hiccup: the requested page comes back empty
      rerender(
        <AdvancedTable
          data={[]} columns={COLUMNS}
          paginationMode="server" totalRows={3} defaultPageSize={2}
        />,
      );
      expect(screen.getByText('No results')).toBeTruthy();
      // No phantom range such as "Showing 3–2 of 3"
      expect(screen.queryByText(/Showing/)).toBeNull();
    });
  });

  describe('sort icons', () => {
    it('hides inactive sort icons when hideSortIcons is set', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} hideSortIcons />);
      // No sort applied yet — sort button icons should be hidden
      const nameBtn = screen.getByLabelText('Sort by Name');
      expect(nameBtn.querySelector('svg')).toBeNull();

      // Sort by Name → only Name's icon appears
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      expect(nameBtn.querySelector('svg')).toBeTruthy();
      // Age button still has no icon
      const ageBtn = screen.getByLabelText('Sort by Age');
      expect(ageBtn.querySelector('svg')).toBeNull();
    });

    it('hides inactive sort icon per-column via hideSortIcon', () => {
      const cols = [
        { key: 'name', title: 'Name' },
        { key: 'age', title: 'Age', hideSortIcon: true },
      ];
      render(<AdvancedTable data={DATA} columns={cols} enablePagination={false} />);
      // Sort by Name → Name icon visible, Age icon hidden
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      const nameBtn = screen.getByLabelText('Sort by Name');
      expect(nameBtn.querySelector('[aria-hidden="true"]')).toBeTruthy();
      // Age button exists but has no icon
      const ageBtn = screen.getByLabelText('Sort by Age');
      expect(ageBtn.querySelector('[aria-hidden="true"]')).toBeNull();
    });

    it('accepts a custom global sortIcon element', () => {
      const SortIcon = () => <span data-testid="custom-icon">▲</span>;
      render(
        <AdvancedTable
          data={DATA} columns={COLUMNS} enablePagination={false}
          sortIcon={<SortIcon />} hideSortIcons
        />,
      );
      // No sort active yet — all icons hidden
      expect(screen.queryByTestId('custom-icon')).toBeNull();
      // Sort by Name → only Name's icon appears
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      expect(screen.getByTestId('custom-icon').closest('button')).toBe(screen.getByLabelText('Sort by Name'));
    });

    it('accepts a custom global sortIcon render function', () => {
      const sortIconFn = ({ direction, active }) => (
        <span data-testid="fn-icon">{active ? direction : 'none'}</span>
      );
      render(<AdvancedTable data={DATA} columns={COLUMNS} enablePagination={false} sortIcon={sortIconFn} />);
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      const nameBtn = screen.getByLabelText('Sort by Name');
      expect(nameBtn.querySelector('[data-testid="fn-icon"]').textContent).toBe('asc');
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      expect(nameBtn.querySelector('[data-testid="fn-icon"]').textContent).toBe('desc');
    });

    it('column sortIcon overrides the global sortIcon', () => {
      const ColIcon = () => <span data-testid="col-icon">●</span>;
      const GlobalIcon = () => <span data-testid="global-icon">○</span>;
      const cols = [
        { key: 'name', title: 'Name', sortIcon: <ColIcon /> },
        { key: 'age', title: 'Age' },
      ];
      render(
        <AdvancedTable
          data={DATA} columns={cols} enablePagination={false}
          sortIcon={<GlobalIcon />}
          hideSortIcons
        />,
      );
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      // Name uses its column-level icon; Age is inactive with hideSortIcons so no icon
      expect(screen.getByTestId('col-icon')).toBeTruthy();
      expect(screen.queryByTestId('global-icon')).toBeNull();
      // Sort by Age uses the global icon (only on Age, Name is now inactive)
      fireEvent.click(screen.getByLabelText('Sort by Age'));
      expect(screen.queryByTestId('global-icon')).toBeTruthy();
      expect(screen.queryByTestId('col-icon')).toBeNull();
    });
  });

  describe('column sortDirection', () => {
    it('uses per-column sortDirection as the first toggle direction', () => {
      const cols = [
        { key: 'id', title: '#', headerCase: 'none', width: 40 },
        { key: 'name', title: 'Name', sortDirection: 'desc' },
        { key: 'age', title: 'Age', headerCase: 'title', align: 'center' },
      ];
      render(<AdvancedTable data={DATA} columns={cols} enablePagination={false} />);
      // Name has sortDirection: 'desc' → first click sorts desc (Z→A)
      fireEvent.click(screen.getByLabelText('Sort by Name'));
      // desc by name: Carol, Bob, Alice
      expect(bodyNames()).toEqual(['Carol', 'Bob', 'Alice']);
    });

    it('lets a desc-first column cycle desc → asc → cleared', () => {
      const onSortChange = vi.fn();
      const cols = [
        { key: 'id', title: '#', headerCase: 'none', width: 40 },
        { key: 'name', title: 'Name', sortDirection: 'desc' },
      ];
      render(
        <AdvancedTable data={DATA} columns={cols} enablePagination={false} onSortChange={onSortChange} />,
      );
      const sort = () => fireEvent.click(screen.getByLabelText('Sort by Name'));

      sort();
      expect(onSortChange).toHaveBeenLastCalledWith('name', 'desc');
      expect(bodyNames()).toEqual(['Carol', 'Bob', 'Alice']);
      sort();
      expect(onSortChange).toHaveBeenLastCalledWith('name', 'asc');
      expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']);
      sort();
      expect(onSortChange).toHaveBeenLastCalledWith('name', null);
      expect(bodyNames()).toEqual(['Alice', 'Bob', 'Carol']);
    });
  });

  describe('collapsible rows', () => {
    const TREE_DATA = [
      {
        id: 1, name: 'Parent A',
        children: [
          { id: 11, name: 'Child A1' },
          { id: 12, name: 'Child A2', children: [{ id: 121, name: 'Grandchild A2-1' }] },
        ],
      },
      { id: 2, name: 'Parent B' },
      {
        id: 3, name: 'Parent C',
        children: [{ id: 31, name: 'Child C1' }],
      },
    ];

    const TREE_COLUMNS = [
      { key: 'id', title: '#', headerCase: 'none', width: 40 },
      { key: 'name', title: 'Name', headerCase: 'title' },
    ];

    // Visible names in rendered order (expand cell = 0, id = 1, name = 2)
    const getNames = () =>
      screen.getAllByRole('row').slice(1).map((r) => within(r).getAllByRole('cell')[2].textContent);

    it('renders expand buttons for rows with children', () => {
      render(<AdvancedTable data={TREE_DATA} columns={TREE_COLUMNS} enablePagination={false} enableCollapsible />);
      const expandButtons = screen.getAllByRole('button', { name: /Expand row|Collapse row/ });
      // Parent A and Parent C have children; Parent B does not
      expect(expandButtons).toHaveLength(2);
    });

    it('expands and shows child rows on click', () => {
      render(<AdvancedTable data={TREE_DATA} columns={TREE_COLUMNS} enablePagination={false} enableCollapsible />);
      // Initially only top-level rows visible
      expect(getNames()).toEqual(['Parent A', 'Parent B', 'Parent C']);

      // Click expand on Parent A (first expand button)
      const expandBtn = screen.getAllByRole('button', { name: /Expand row/ })[0];
      fireEvent.click(expandBtn);

      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Parent B', 'Parent C']);
    });

    it('collapses child rows when clicking collapse', () => {
      render(<AdvancedTable data={TREE_DATA} columns={TREE_COLUMNS} enablePagination={false} enableCollapsible />);

      // Expand Parent A
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);
      expect(getNames()).toContain('Child A1');

      // Collapse Parent A (button now says "Collapse row")
      fireEvent.click(screen.getAllByRole('button', { name: /Collapse row/ })[0]);
      expect(getNames()).toEqual(['Parent A', 'Parent B', 'Parent C']);
    });

    it('supports nested expansion (grandchildren)', () => {
      render(<AdvancedTable data={TREE_DATA} columns={TREE_COLUMNS} enablePagination={false} enableCollapsible />);

      // Expand Parent A
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);
      // Now expand Child A2 (second expand button)
      const expandBtns = screen.getAllByRole('button', { name: /Expand row/ });
      // First expand btn is now Child A2 (Parent A is collapsed)
      fireEvent.click(expandBtns[0]);

      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Grandchild A2-1', 'Parent B', 'Parent C']);
    });

    it('starts with defaultExpandedKeys', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          defaultExpandedKeys={[1]}
        />,
      );
      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Parent B', 'Parent C']);
    });

    it('fires onExpandChange when toggling', () => {
      const onExpandChange = vi.fn();
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          onExpandChange={onExpandChange}
        />,
      );
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);
      expect(onExpandChange).toHaveBeenCalledWith([1]);
    });

    it('works in controlled mode with expandedRowKeys', () => {
      const onExpandChange = vi.fn();
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          expandedRowKeys={[1]}
          onExpandChange={onExpandChange}
        />,
      );
      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Parent B', 'Parent C']);

      // Collapsing via click calls the callback; parent must update expandedRowKeys
      fireEvent.click(screen.getAllByRole('button', { name: /Collapse row/ })[0]);
      expect(onExpandChange).toHaveBeenCalledWith([]);
      // Since expandedRowKeys stays [1], children remain visible (controlled)
      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Parent B', 'Parent C']);
    });

    it('respects maxNestingDepth', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          defaultExpandedKeys={[1, 12]}
          maxNestingDepth={1}
        />,
      );
      // Grandchild A2-1 should NOT appear (depth 2 > maxNestingDepth 1)
      expect(getNames()).toEqual(['Parent A', 'Child A1', 'Child A2', 'Parent B', 'Parent C']);
    });

    it('supports getRowChildren function', () => {
      const customData = [
        { id: 1, name: 'Root', subItems: [{ id: 11, name: 'Sub1' }] },
      ];
      render(
        <AdvancedTable
          data={customData} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          getRowChildren={(row) => row.subItems || null}
        />,
      );
      const expandBtns = screen.getAllByRole('button', { name: /Expand row/ });
      expect(expandBtns).toHaveLength(1);

      fireEvent.click(expandBtns[0]);
      expect(getNames()).toEqual(['Root', 'Sub1']);
    });

    it('supports custom expandIcon', () => {
      const CustomIcon = ({ expanded }) => <span data-testid="custom-expand">{expanded ? '−' : '+'}</span>;
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          expandIcon={CustomIcon}
        />,
      );
      const icons = screen.getAllByTestId('custom-expand');
      expect(icons[0].textContent).toBe('+');
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);
      expect(screen.getAllByTestId('custom-expand')[0].textContent).toBe('−');
    });

    it('indent increases with depth', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          defaultExpandedKeys={[1, 12]}
          indentSize={30}
        />,
      );
      // The indent is applied to the first data column (id), which is cell index 1 (expand=0, id=1, name=2)
      const idCells = screen.getAllByRole('row').slice(1).map(r => within(r).getAllByRole('cell')[1]);
      // Parent A (depth 0): no indent padding
      expect(idCells[0].style.paddingLeft).toBe('');
      // Child A1 (depth 1): 30*1 + 12 = 42px
      expect(idCells[1].style.paddingLeft).toBe('42px');
      // Child A2 (depth 1): same
      expect(idCells[2].style.paddingLeft).toBe('42px');
      // Grandchild A2-1 (depth 2): 30*2 + 12 = 72px
      expect(idCells[3].style.paddingLeft).toBe('72px');
    });

    it('select-all includes visible child rows', () => {
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible enableRowSelection
          defaultExpandedKeys={[1]}
          onSelectionChange={onSelectionChange}
        />,
      );
      fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
      // Parent A + its visible children A1/A2, plus the collapsed parents B and C
      expect(onSelectionChange).toHaveBeenLastCalledWith([1, 11, 12, 2, 3]);
    });

    it('gives tree rows unique select labels', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible enableRowSelection
          defaultExpandedKeys={[1]}
        />,
      );
      // Labels must be unique per visible row, not shared across tree rows
      const labels = screen
        .getAllByRole('checkbox', { name: /^Select row \d+$/ })
        .map((cb) => cb.getAttribute('aria-label'));
      expect(labels).toEqual([
        'Select row 1',
        'Select row 2',
        'Select row 3',
        'Select row 4',
        'Select row 5',
      ]);
      expect(new Set(labels).size).toBe(5);
    });

    it('does not render an expand button past maxNestingDepth', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          defaultExpandedKeys={[1]}
          maxNestingDepth={1}
        />,
      );
      const rows = screen.getAllByRole('row').slice(1);
      // Child A2 (third visible row) has children, but they sit past the limit
      expect(within(rows[2]).queryByRole('button')).toBeNull();
      // Parent A keeps its toggle
      expect(within(rows[0]).getByRole('button')).toBeTruthy();
    });

    it('keeps child selection when a sibling branch collapses', () => {
      // Rows without ids exercise the fallback-key path
      const IDLESS_TREE = [
        { name: 'A', children: [{ name: 'A1' }, { name: 'A2' }] },
        { name: 'B', children: [{ name: 'B1' }, { name: 'B2' }] },
        { name: 'C' },
      ];
      const IDLESS_COLUMNS = [{ key: 'name', title: 'Name', headerCase: 'none' }];
      render(
        <AdvancedTable
          data={IDLESS_TREE} columns={IDLESS_COLUMNS}
          enablePagination={false} enableCollapsible enableRowSelection
        />,
      );
      // Expand both parents
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);
      fireEvent.click(screen.getAllByRole('button', { name: /Expand row/ })[0]);

      // Select B1 (visible order: A, A1, A2, B, B1, B2, C)
      const b1 = screen.getByRole('checkbox', { name: 'Select row 5' });
      fireEvent.click(b1);
      expect(b1.checked).toBe(true);

      // Collapse sibling parent A (first "Collapse row" button) — B1 stays selected
      fireEvent.click(screen.getAllByRole('button', { name: /Collapse row/ })[0]);
      // Visible order is now A, B, B1, B2, C → B1 is the third row
      expect(screen.getByRole('checkbox', { name: 'Select row 3' }).checked).toBe(true);
    });

    it('search matches child rows and keeps their ancestors', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
        />,
      );
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Child C1' } });
      // Matching branches auto-expand so the match is visible even though
      // Parent C started collapsed.
      expect(getNames()).toEqual(['Parent C', 'Child C1']);
    });

    it('search auto-expands every ancestor of a nested match', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
        />,
      );
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Grandchild A2-1' } });
      expect(getNames()).toEqual(['Parent A', 'Child A2', 'Grandchild A2-1']);
    });

    it('allows collapsing an auto-expanded branch during search', () => {
      render(
        <AdvancedTable
          data={TREE_DATA} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
        />,
      );
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Child C1' } });
      expect(getNames()).toEqual(['Parent C', 'Child C1']);

      fireEvent.click(screen.getByRole('button', { name: 'Collapse row' }));
      expect(getNames()).toEqual(['Parent C']);

      fireEvent.click(screen.getByRole('button', { name: 'Expand row' }));
      expect(getNames()).toEqual(['Parent C', 'Child C1']);
    });

    it('does not crash on cyclic children', () => {
      const cyclic = { id: 1, name: 'Loop' };
      cyclic.children = [cyclic];
      render(
        <AdvancedTable
          data={[cyclic]} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
          defaultExpandedKeys={[1]}
        />,
      );
      // The self-child is cut instead of overflowing the stack
      expect(getNames()).toEqual(['Loop']);
    });

    it('does not crash when searching cyclic children', () => {
      const cyclic = { id: 1, name: 'Loop' };
      cyclic.children = [cyclic];
      render(
        <AdvancedTable
          data={[cyclic]} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
        />,
      );
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Loop' } });
      expect(getNames()).toEqual(['Loop']);
    });

    it('does not duplicate id-less cyclic rows when expanded', () => {
      const cyclic = { name: 'Loop' };
      cyclic.children = [cyclic];
      render(
        <AdvancedTable
          data={[cyclic]} columns={TREE_COLUMNS}
          enablePagination={false} enableCollapsible
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Expand row' }));
      // The object-identity guard cuts the self-reference even though the
      // fallback key differs at each depth.
      expect(getNames()).toEqual(['Loop']);
      expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    });
  });

  describe('column visibility', () => {
    const headerTexts = () => screen.getAllByRole('columnheader').map((th) => th.textContent);

    it('hides columns listed in defaultHiddenColumns', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} defaultHiddenColumns={['age', 'status']} enablePagination={false} />);
      expect(headerTexts()).not.toContain('Age');
      expect(headerTexts()).not.toContain('Status');
      expect(headerTexts()).toContain('Name');
    });

    it('toggles a column from the Columns menu and reports hidden keys', () => {
      const onChange = vi.fn();
      render(
        <AdvancedTable data={DATA} columns={COLUMNS} enableColumnVisibility
                       onColumnVisibilityChange={onChange} enablePagination={false} />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
      fireEvent.click(screen.getByRole('checkbox', { name: 'Age' }));
      expect(onChange).toHaveBeenCalledWith(['age']);
      expect(headerTexts()).not.toContain('Age');
    });

    it('does not allow hiding the last visible column', () => {
      render(
        <AdvancedTable data={DATA} columns={COLUMNS.slice(0, 2)} enableColumnVisibility
                       defaultHiddenColumns={['id']} enablePagination={false} />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
      expect(screen.getByRole('checkbox', { name: 'Name' }).disabled).toBe(true);
    });
  });

  describe('export', () => {
    it('passes all filtered rows and visible columns to onExport', () => {
      const onExport = vi.fn();
      render(
        <AdvancedTable data={DATA} columns={COLUMNS} enableExport onExport={onExport}
                       defaultHiddenColumns={['salary']} defaultPageSize={1} />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Export' }));
      const [rows, cols] = onExport.mock.calls[0];
      expect(rows).toHaveLength(3); // every page, not just the current one
      expect(cols.map((c) => c.key)).not.toContain('salary');
    });

    it('disables export when there are no rows', () => {
      render(<AdvancedTable data={[]} columns={COLUMNS} enableExport />);
      expect(screen.getByRole('button', { name: 'Export' }).disabled).toBe(true);
    });
  });

  describe('loading and empty state', () => {
    it('renders skeleton rows instead of data while loading', () => {
      render(<AdvancedTable data={DATA} columns={COLUMNS} loading loadingRows={4} />);
      expect(screen.getAllByTestId('rft-skeleton-row')).toHaveLength(4);
      expect(screen.queryByText('Alice')).toBeNull();
      expect(screen.queryByText('No data available')).toBeNull();
    });

    it('shows a custom empty message', () => {
      render(<AdvancedTable data={[]} columns={COLUMNS} emptyMessage="Nothing here yet" />);
      expect(screen.getByText('Nothing here yet')).toBeTruthy();
    });
  });
});
