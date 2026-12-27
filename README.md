# react-flexi-table

A modern, lightweight React data table with sorting, global search, typed column filters, pagination, footer summaries, and support for both **Tailwind CSS** and **Bootstrap**.

[![npm](https://img.shields.io/npm/v/@codefish24/react-flexi-table)](https://www.npmjs.com/package/@codefish24/react-flexi-table)
[![license](https://img.shields.io/npm/l/@codefish24/react-flexi-table)](LICENSE)

---

## Features

- **Sorting** — click any column header to sort asc / desc / clear
- **Global search** — instant full-table search across all columns
- **Typed column filters** — text, select, number, date, date range, boolean — opt-in per column
- **Pagination** — built-in page navigation with page-size selector
- **Server-side pagination** — `paginationMode="server"` trusts your data as the current page
- **Collapsible tree rows** — expandable hierarchies with tree-aware search and filters
- **Row selection** — checkbox column with select-all, controlled or uncontrolled
- **CSV export** — one prop adds an Export button for all filtered rows (Excel-safe)
- **Column visibility** — a "Columns" menu to hide / show columns
- **Loading skeleton** — `loading` prop shows placeholder rows while data is fetched
- **Headless hook** — use `useTableData` to build your own UI with the same logic
- **Footer summaries** — computed over all filtered rows (not just current page)
- **Custom cell rendering** — full control via `col.render`
- **Per-column styles** — `align`, `width`, `minWidth`, `cellClassName`, `headerClassName`
- **Row details** — optional full-width sub-row beneath each data row, driven by a data field or custom function
- **Font size presets** — `sm`, `md`, `lg` or fully custom `{ wrapper, header, body }` values
- **Dual framework** — Tailwind CSS or Bootstrap out of the box

---

## Installation

```bash
npm install @codefish24/react-flexi-table
```

Import the stylesheet once in your app entry:

```js
import '@codefish24/react-flexi-table/dist/index.css';
```

---

## Quick Start

```jsx
import { AdvancedTable } from '@codefish24/react-flexi-table';
import '@codefish24/react-flexi-table/dist/index.css';

const columns = [
  { key: 'name',  title: 'Name',  sortable: true },
  { key: 'age',   title: 'Age',   sortable: true },
  { key: 'email', title: 'Email', sortable: true },
];

const data = [
  { id: 1, name: 'Alice',  age: 28, email: 'alice@example.com' },
  { id: 2, name: 'Bob',    age: 34, email: 'bob@example.com'   },
  { id: 3, name: 'Carol',  age: 22, email: 'carol@example.com' },
];

export default function App() {
  return <AdvancedTable data={data} columns={columns} />;
}
```

---

## Props

### `<AdvancedTable />`

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `array` | `[]` | Row data |
| `columns` | `array` | `[]` | Column definitions (see below) |
| `enableSorting` | `boolean` | `true` | Sort on column header click |
| `enableFiltering` | `boolean` | `false` | Show per-column filter inputs (opt-in per column via `col.filterable`) |
| `enableGlobalSearch` | `boolean` | `true` | Show global search bar |
| `enablePagination` | `boolean` | `true` | Show pagination bar |
| `defaultPageSize` | `number` | `10` | Rows shown per page |
| `pageSizeOptions` | `(number \| object)[]` | `[10, 25, 50, 100]` | Page size dropdown options — use `{ value: -1, label: 'All' }` to offer all rows |
| `paginationMode` | `string` | `'client'` | `'client'` paginates `data` locally; `'server'` treats `data` as the already-paginated current page |
| `totalRows` | `number` | — | Authoritative row count in `server` mode; omit when the total is unknown (hides "of N") |
| `showFirstPageButton` | `boolean` | `true` | Show the first-page button |
| `showLastPageButton` | `boolean` | `true` | Show the last-page button |
| `enableFooter` | `boolean` | `false` | Show footer row (legacy — see `footerSummaryConfig.enabled`) |
| `footerSummaryConfig` | `object` | `{ showColumnSummaries: true }` | Footer options — `enabled` turns the footer on; it takes precedence over `enableFooter`, so you only need to set one |
| `uiFramework` | `string` | `'tailwind'` | `'tailwind'` or `'bootstrap'` |
| `fontFamily` | `string` | `'font-inter'` | CSS class applied to the container |
| `fontSize` | `string \| object` | `'md'` | Font size preset (`'sm'`, `'md'`, `'lg'`) or custom object `{ wrapper, header, body }` |
| `getRowKey` | `function` | — | `(row, index) => key` — custom row key resolver |
| `globalSearchPlaceholder` | `string` | `'Search...'` | Placeholder for the search input |
| `showRowDetail` | `boolean` | `false` | Show row detail below each data row |
| `rowDetailKey` | `string` | `'detail'` | Field name for row detail in row data |
| `getRowDetail` | `function` | — | `(row) => string\|ReactNode\|null` — custom row detail renderer |
| `rowDetailClassName` | `string` | — | Custom CSS class for row detail row |
| `enableRowSelection` | `boolean` | `false` | Show a checkbox column for row selection |
| `selectedRowKeys` | `array` | — | Controlled selected row keys `(string\|number)[]` |
| `onSelectionChange` | `function` | — | `(keys) => void` — fired whenever the selection changes |
| `enableCollapsible` | `boolean` | `false` | Enable expand/collapse for rows with children (tree view) |
| `childrenKey` | `string` | `'children'` | Field name for child rows in data |
| `getRowChildren` | `function` | — | `(row) => row[]` — custom children accessor (wins over `childrenKey`) |
| `expandedRowKeys` | `array` | — | Controlled expanded row keys |
| `onExpandChange` | `function` | — | `(expandedKeys) => void` — fired when expansion changes |
| `defaultExpandedKeys` | `array` | `[]` | Initial expanded keys (uncontrolled mode) |
| `expandIcon` | `ReactNode \| function` | — | Custom expand/collapse icon, or `({ expanded }) => ReactNode` |
| `indentSize` | `number` | `24` | Pixels of indent per nesting level |
| `maxNestingDepth` | `number` | — | Maximum nesting depth to render (deeper children are hidden, no toggle shown) |
| `onSortChange` | `function` | — | `(key, direction \| null) => void` — fired on sort toggle |
| `onFilterChange` | `function` | — | `(filters) => void` — fired when a column filter changes |
| `onGlobalSearchChange` | `function` | — | `(term) => void` — fired when the global search term changes |
| `onPageChange` | `function` | — | `(page) => void` — fired on page change |
| `onPageSizeChange` | `function` | — | `(size) => void` — fired when the page size changes |
| `enableColumnVisibility` | `boolean` | `false` | Show a "Columns" menu to hide / show columns |
| `hiddenColumns` | `string[]` | — | Controlled hidden column keys |
| `defaultHiddenColumns` | `string[]` | `[]` | Initially hidden column keys (uncontrolled mode) |
| `onColumnVisibilityChange` | `function` | — | `(hiddenKeys) => void` — fired when a column is hidden or shown |
| `columnsLabel` | `ReactNode` | `'Columns'` | Label for the Columns button |
| `enableExport` | `boolean` | `false` | Show an Export button that downloads all filtered rows as CSV |
| `exportFilename` | `string` | `'export.csv'` | Download file name |
| `exportLabel` | `ReactNode` | `'Export'` | Label for the Export button |
| `onExport` | `function` | — | `(rows, columns) => void` — replaces the built-in CSV download |
| `loading` | `boolean` | `false` | Show skeleton rows instead of data |
| `loadingRows` | `number` | page size (max 10) | Number of skeleton rows while loading |
| `emptyMessage` | `ReactNode` | `'No data available'` | Content shown when there are no rows |

> **Deprecated:** `showRowSubtitle`, `rowSubtitleKey`, `getRowSubtitle`, and `rowSubtitleClassName` still work but will log a warning in development.

### Column definition

| Property | Type | Default | Description |
|---|---|---|---|
| `key` | `string` | **required** | Maps to a field in your data object |
| `title` | `string` | **required** | Column header label |
| `hideable` | `boolean` | `true` | Allow hiding this column from the Columns menu |
| `exportable` | `boolean` | `true` | Include this column in CSV export |
| `exportValue` | `function` | — | `(value, row) => value` — what to write to CSV instead of the raw field |
| `sortable` | `boolean` | `true` | Allow sorting on this column |
| `filterable` | `boolean` | `false` | Show a filter input (requires `enableFiltering={true}`) |
| `filterType` | `string` | `'text'` | Filter input type — see table below |
| `filterOptions` | `string[]` | — | Options for `'select'` filter type |
| `render` | `function` | — | `(value, row) => ReactNode` — custom cell renderer |
| `footerSummary` | `function` | — | `(allFilteredRows) => ReactNode\|string` — footer cell content |
| `align` | `string` | — | `'left'` \| `'center'` \| `'right'` |
| `width` | `number\|string` | — | Fixed column width e.g. `120` or `'10%'` |
| `minWidth` | `number\|string` | — | Minimum column width |
| `headerClassName` | `string` | — | Extra CSS class on the `<th>` |
| `cellClassName` | `string` | — | Extra CSS class on every `<td>` in this column |
| `headerCase` | `string` | `'uppercase'` | Header text transform: `'uppercase'`, `'lowercase'`, `'title'`, `'sentence'`, or `'none'` |

### Filter types (`filterType`)

| Value | UI rendered | Match behaviour |
|---|---|---|
| `'text'` (default) | Text input | Case-insensitive substring match |
| `'select'` | Dropdown | Exact string match — provide `filterOptions: []` |
| `'number'` | Number input | Exact numeric equality |
| `'boolean'` | Yes / No / All dropdown | Boolean / truthy equality |
| `'date'` | Date picker | Matches rows whose date (`YYYY-MM-DD`) starts with the selected value — works with strings and `Date` objects |
| `'daterange'` | Two date pickers (From / To) | Inclusive range by calendar day — rows on the From and To dates are included |

Sorting compares numbers numerically, `Date` objects chronologically, and everything else as natural-order text. Empty values (`null` / `undefined`) always sort last, in both directions.

---

## Examples

### Pagination

```jsx
<AdvancedTable
  data={data}
  columns={columns}
  enablePagination={true}
  defaultPageSize={25}
  pageSizeOptions={[25, 50, 100, { value: -1, label: 'All' }]}
/>
```

### Server-side pagination

With `paginationMode="server"` the table treats `data` as the already-paginated
current page — no local slicing, filtering, or page resets on refetch. Pass the
authoritative count via `totalRows`; omit it when the total is unknown and the
info bar shows `Showing 1–25` without "of N" (the last page is inferred from the
first not-full page).

```jsx
<AdvancedTable
  data={pageRows}            // just the rows for the current page
  columns={columns}
  paginationMode="server"
  totalRows={totalCount}     // omit when unknown
  onPageChange={(page) => fetchPage(page)}
  onPageSizeChange={(size) => fetchPage(1, size)}
/>
```

### Global search + column filters

```jsx
const columns = [
  { key: 'name',  title: 'Name',  filterable: true },           // text (default)
  { key: 'email', title: 'Email', filterable: true },           // text (default)
  { key: 'age',   title: 'Age' },                               // no filter
];

<AdvancedTable
  data={data}
  columns={columns}
  enableGlobalSearch={true}
  enableFiltering={true}
/>
```

### Typed column filters

```jsx
const columns = [
  // Free-text search
  { key: 'name', title: 'Name', filterable: true, filterType: 'text' },

  // Dropdown — pick from a fixed list
  {
    key: 'department',
    title: 'Department',
    filterable: true,
    filterType: 'select',
    filterOptions: ['Engineering', 'Design', 'Marketing', 'Sales'],
  },

  // Numeric equality
  { key: 'age', title: 'Age', filterable: true, filterType: 'number' },

  // Yes / No toggle
  { key: 'active', title: 'Active', filterable: true, filterType: 'boolean' },

  // Single date picker
  { key: 'created', title: 'Created', filterable: true, filterType: 'date' },

  // From / To date range
  { key: 'joined', title: 'Joined', filterable: true, filterType: 'daterange' },
];

<AdvancedTable
  data={data}
  columns={columns}
  enableFiltering={true}
/>
```

### Custom cell rendering

```jsx
const columns = [
  {
    key: 'status',
    title: 'Status',
    render: (value) => (
      <span className={value === 'Active' ? 'badge-green' : 'badge-red'}>
        {value}
      </span>
    ),
  },
  {
    key: 'salary',
    title: 'Salary',
    align: 'right',
    render: (value) => `$${value.toLocaleString()}`,
  },
];
```

### Header text case

Control the column header text transformation per column:

```jsx
const columns = [
  { key: 'name', title: 'Name', headerCase: 'title' },        // "Name"
  { key: 'email', title: 'Email Address', headerCase: 'sentence' }, // "Email address"
  { key: 'status', title: 'Status', headerCase: 'none' },     // "Status" (as-is)
  { key: 'age', title: 'Age' },                               // "AGE" (default: uppercase)
];
```

### Font size

Use a preset or customize font sizes for wrapper, header, and body cells:

```jsx
// Preset sizes
<AdvancedTable data={data} columns={columns} fontSize="sm" />  // Small
<AdvancedTable data={data} columns={columns} fontSize="md" />  // Medium (default)
<AdvancedTable data={data} columns={columns} fontSize="lg" />  // Large

// Custom sizes
<AdvancedTable
  data={data}
  columns={columns}
  fontSize={{
    wrapper: '14px',   // Table wrapper base size
    header: '12px',    // Header cells
    body: '13px'       // Body cells
  }}
/>
```

**Preset values:**

| Preset | Wrapper | Header | Body |
|--------|---------|--------|------|
| `sm` | 13px | 11px | 12px |
| `md` | 14px | 12px | 13px |
| `lg` | 16px | 14px | 15px |

### Footer summaries

Footer values are computed over **all filtered rows**, so totals/averages stay correct while paginating.

```jsx
const columns = [
  {
    key: 'salary',
    title: 'Salary',
    footerSummary: (rows) =>
      `Total: $${rows.reduce((s, r) => s + r.salary, 0).toLocaleString()}`,
  },
  {
    key: 'age',
    title: 'Age',
    footerSummary: (rows) =>
      `Avg: ${Math.round(rows.reduce((s, r) => s + r.age, 0) / rows.length)}`,
  },
];

<AdvancedTable
  data={data}
  columns={columns}
  footerSummaryConfig={{ enabled: true, showColumnSummaries: true }}
/>

// Or with the legacy prop alone — both no longer need to be set together:
<AdvancedTable
  data={data}
  columns={columns}
  enableFooter={true}
/>
```

### Bootstrap

```jsx
<AdvancedTable data={data} columns={columns} uiFramework="bootstrap" />
```

### Custom row key

```jsx
<AdvancedTable data={data} columns={columns} getRowKey={(row) => row.uuid} />
```

### Row detail

Display additional information below each row with a full-width detail row:

```jsx
// Using default 'detail' field
const data = [
  { 
    id: 1, 
    name: 'Alice', 
    age: 28, 
    detail: 'Department: Engineering' 
  },
  { 
    id: 2, 
    name: 'Bob', 
    age: 34 
    // No detail for this row
  },
];

<AdvancedTable 
  data={data}
  columns={columns}
  showRowDetail={true}
/>

// Custom field name
<AdvancedTable 
  data={data}
  columns={columns}
  showRowDetail={true}
  rowDetailKey="notes"  // Use 'notes' field instead
/>

// Dynamic detail with function
<AdvancedTable 
  data={data}
  columns={columns}
  showRowDetail={true}
  getRowDetail={(row) => 
    row.priority === 'high' ? `⚠️ Priority: ${row.priority}` : null
  }
/>

// Custom styles
<AdvancedTable 
  data={data}
  columns={columns}
  showRowDetail={true}
  rowDetailClassName="bg-yellow-50 text-yellow-700 px-4 py-2"
/>
```

**Behavior:**
- `showRowDetail={true}` is required to enable all row detail rendering — both `rowDetailKey` and `getRowDetail` are no-ops without it
- Row details span the full width of the table (uses `colSpan={columns.length}`)
- If `getRowDetail` returns `null`, no detail row is rendered for that row
- `getRowDetail` takes priority over `rowDetailKey` if both are provided
- The old props `showRowSubtitle`, `rowSubtitleKey`, `getRowSubtitle`, and `rowSubtitleClassName` are deprecated but still supported

### Row selection

Enable a checkbox column and receive the selected row keys as they change. Selection keys are derived from `getRowKey` (or the row's `id`), so they stay stable across pages and re-sorts.

```jsx
const [selected, setSelected] = useState([]);

<AdvancedTable
  data={data}
  columns={columns}
  enableRowSelection={true}
  onSelectionChange={(keys) => setSelected(keys)}
/>
```

- `onSelectionChange` receives `(string | number)[]` keys for all selected rows, across pages
- The header checkbox selects / deselects all rows on the current page
- Pass `selectedRowKeys={[...]}` to control the selection from outside (controlled mode)
- If rows have no `id`, pass `getRowKey` — otherwise keys fall back to the row's position and
  selection can shift when sorting or paging (a dev-mode console warning flags this)

### Collapsible tree rows

Give rows a `children` array (or a custom accessor) and turn on `enableCollapsible`:

```jsx
const data = [
  {
    id: 1, name: 'Engineering',
    children: [
      { id: 11, name: 'Frontend' },
      { id: 12, name: 'Backend' },
    ],
  },
  { id: 2, name: 'Design' },
];

<AdvancedTable
  data={data}
  columns={columns}
  enableCollapsible={true}
  defaultExpandedKeys={[1]}   // start with Engineering expanded
  indentSize={24}             // px of indent per level
  onExpandChange={(keys) => console.log(keys)}
/>
```

- Rows with children get an expand/collapse toggle in a leading gutter column
- `getRowChildren={(row) => row.subItems}` reads children from any field shape
- `maxNestingDepth` hides levels beyond the limit (rows at the limit show no toggle)
- Global search and column filters are tree-aware: a row survives if it matches
  or any of its descendants does, so matching child rows keep their ancestors on screen
- Sorting is applied within each level, so children are ordered under their parent
  (children read through a custom `getRowChildren` keep their original order)
- Pagination and the row count are based on top-level rows, so a parent and its
  children always stay on the same page
- TheSV export

```jsx
<AdvancedTable
  data={data}
  columns={[
    { key: 'name', title: 'Name' },
    { key: 'salary', title: 'Salary', exportValue: (v) => v.toFixed(2) },
    { key: 'actions', title: '', exportable: false, render: () => <button>Edit</button> },
  ]}
  enableExport={true}
  exportFilename="employees.csv"
/>
```

- Exports **all filtered and sorted rows** (every page in client mode), using the visible columns
- Cells starting with `=`, `+`, `-`, `@` are escaped so spreadsheets don't run them as formulas
- Pass `onExport={(rows, columns) => ...}` to handle export yourself (e.g. Excel or a server download)
- `toCsv(rows, columns)` and `exportToCsv(rows, columns, filename)` are also exported for use outside the table

### Column visibility

```jsx
<AdvancedTable
  data={data}
  columns={columns}
  enableColumnVisibility={true}
  defaultHiddenColumns={['email']}
  onColumnVisibilityChange={(hidden) => localStorage.setItem('hidden', JSON.stringify(hidden))}
/>
```

- Set `hideable: false` on a column to keep it always visible
- The last visible column can't be hidden
- Pass `hiddenColumns={[...]}` to control visibility from outside

### Loading and empty state

```jsx
<AdvancedTable
  data={rows}
  columns={columns}
  loading={isFetching}
  emptyMessage={<span>No users yet — <a href="/invite">invite someone</a></span>}
/>
```

### Headless hook

Use the same sorting, filtering, search and pagination logic with your own markup:

```jsx
import { useTableData } from '@codefish24/react-flexi-table';

function MyTable({ data, columns }) {
  const { displayData, globalSearch, setGlobalSearch, handleSort, currentPage, totalPages, handlePageChange } =
    useTableData(data, columns, { defaultPageSize: 20 });

  return (
    <>
      <input value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} />
      {/* render displayData however you like */}
    </>
  );
}
```

### C select-all checkbox covers every visible row, including expanded children
- Pass `expandedRowKeys={[...]}` to control expansion from outside (controlled mode)

### Change callbacks (server-side data)

The table stays uncontrolled internally, but every state change is reported so you can fetch server-side and feed the result back through `data`:

```jsx
const [rows, setRows] = useState([]);

<AdvancedTable
  data={rows}
  columns={columns}
  onSortChange={(key, direction) => fetchData({ sort: key, dir: direction })}
  onFilterChange={(filters) => fetchData({ filters })}
  onGlobalSearchChange={(term) => fetchData({ q: term })}
  onPageChange={(page) => fetchData({ page })}
  onPageSizeChange={(size) => fetchData({ page: 1, size })}
/>

function fetchData(params) {
  api.get('/users', { params }).then(({ data }) => setRows(data));
}
```

## Local Development

```bash
# Clone and install
git clone https://github.com/codefish24/react-flexi-table.git
cd react-flexi-table
npm install

# Start the demo in the browser (hot-reload)
npm run dev

# Run the unit + component test suite
npm test

# Build the library
npm run build
```

---

## License

MIT © [codefish24](https://github.com/codefish24)