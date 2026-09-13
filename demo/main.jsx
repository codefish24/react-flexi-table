import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { AdvancedTable } from '../src/components/AdvancedTable';

// ── Sample data: 120 employees ──────────────────────────────────────────────
const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'];
const STATUSES    = ['Active', 'On Leave', 'Remote'];

const DATA = Array.from({ length: 120 }, (_, i) => ({
  id:         i + 1,
  name:       ['Alice Chen', 'Bob Smith', 'Carol Jones', 'David Kim', 'Eva Müller',
               'Frank Lee', 'Grace Wu', 'Hank Patel', 'Iris Tanaka', 'Jack Nguyen'][i % 10] + ` #${i + 1}`,
  age:        22 + (i % 40),
  department: DEPARTMENTS[i % DEPARTMENTS.length],
  salary:     40000 + (i % 20) * 2500,
  status:     STATUSES[i % STATUSES.length],
  email:      `user${i + 1}@acme.com`,
  joined:     `${2018 + (i % 6)}-${String((i % 12) + 1).padStart(2, '0')}-01`,
  detail:   i % 5 === 0 ? `📌 ${['Engineering', 'Design'].includes(DEPARTMENTS[i % DEPARTMENTS.length]) ? 'Technical team member' : 'Support team member'}` : undefined,
}));

const STATUS_COLORS = {
  Active:   'bg-green-100 text-green-700',
  'On Leave': 'bg-yellow-100 text-yellow-700',
  Remote:   'bg-blue-100 text-blue-700',
};

// ── Tree data for collapsible demo ────────────────────────────────────────────
const TREE_DATA = [
  {
    id: 1, name: 'Engineering', department: 'Engineering', headcount: 42, budget: 5200000,
    children: [
      {
        id: 11, name: 'Frontend', department: 'Engineering', headcount: 18, budget: 2200000,
        children: [
          { id: 111, name: 'Alice Chen', department: 'Frontend', headcount: 6, budget: 750000, status: 'Active' },
          { id: 112, name: 'Bob Smith', department: 'Frontend', headcount: 6, budget: 750000, status: 'Remote' },
          { id: 113, name: 'Carol Jones', department: 'Frontend', headcount: 6, budget: 700000, status: 'Active' },
        ],
      },
      {
        id: 12, name: 'Backend', department: 'Engineering', headcount: 15, budget: 1800000,
        children: [
          { id: 121, name: 'David Kim', department: 'Backend', headcount: 8, budget: 1000000, status: 'Active' },
          { id: 122, name: 'Eva Müller', department: 'Backend', headcount: 7, budget: 800000, status: 'On Leave' },
        ],
      },
      {
        id: 13, name: 'DevOps', department: 'Engineering', headcount: 9, budget: 1200000,
        children: [
          { id: 131, name: 'Frank Lee', department: 'DevOps', headcount: 5, budget: 650000, status: 'Active' },
          { id: 132, name: 'Grace Wu', department: 'DevOps', headcount: 4, budget: 550000, status: 'Remote' },
        ],
      },
    ],
  },
  {
    id: 2, name: 'Design', department: 'Design', headcount: 12, budget: 1500000,
    children: [
      { id: 21, name: 'Hank Patel', department: 'Design', headcount: 6, budget: 750000, status: 'Active' },
      { id: 22, name: 'Iris Tanaka', department: 'Design', headcount: 6, budget: 750000, status: 'Remote' },
    ],
  },
  {
    id: 3, name: 'Marketing', department: 'Marketing', headcount: 18, budget: 2100000,
    children: [
      { id: 31, name: 'Jack Nguyen', department: 'Marketing', headcount: 9, budget: 1050000, status: 'Active' },
      { id: 32, name: 'Karen White', department: 'Marketing', headcount: 9, budget: 1050000, status: 'On Leave' },
    ],
  },
];

// ── Column definitions ───────────────────────────────────────────────────────
const COLUMNS = [
  { key: 'id',         title: '#',          width: 56,  align: 'center', sortable: true, headerCase: 'none' },
  { key: 'name',       title: 'Name',       sortable: true, filterable: true, filterType: 'text', headerCase: 'title' },
  { key: 'age',        title: 'Age',        width: 72,  align: 'center', sortable: true, filterable: true, filterType: 'number', headerCase: 'title' },
  { key: 'department', title: 'Department', sortable: true, filterable: true, filterType: 'select', filterOptions: ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'], headerCase: 'title' },
  {
    key: 'salary',
    title: 'Salary',
    align: 'right',
    sortable: true,
    render: (val) => (
      <span className="font-mono font-medium text-gray-800">
        ${val.toLocaleString()}
      </span>
    ),
    footerSummary: (rows) =>
      <span className="font-mono font-semibold text-blue-700">
        Avg ${Math.round(rows.reduce((s, r) => s + r.salary, 0) / (rows.length || 1)).toLocaleString()}
      </span>,
  },
  {
    key: 'status',
    title: 'Status',
    sortable: true,
    filterable: true,
    filterType: 'select',
    filterOptions: ['Active', 'On Leave', 'Remote'],
    render: (val) => (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[val]}`}>
        {val}
      </span>
    ),
  },
  { key: 'email',  title: 'Email',  sortable: true, headerCase: 'title' },
  { key: 'joined', title: 'Joined', sortable: true, width: 110, filterable: true, filterType: 'daterange', headerCase: 'title' },
];

// ── Demo App ─────────────────────────────────────────────────────────────────
function App() {
  const [framework, setFramework] = useState('tailwind');
  const [showFilters, setShowFilters] = useState(false);
  const [showFooter, setShowFooter]   = useState(true);
  const [showRowDetail, setShowRowDetail] = useState(true);
  const [rowSelection, setRowSelection] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [showCollapsible, setShowCollapsible] = useState(true);

  // Tree column definitions (no filters, just sortable display)
  const TREE_COLUMNS = [
    { key: 'name',       title: 'Name',       sortable: true, headerCase: 'title' },
    { key: 'headcount',  title: 'Headcount',  width: 100, align: 'center', sortable: true, headerCase: 'title' },
    {
      key: 'budget',
      title: 'Budget',
      align: 'right',
      sortable: true,
      render: (val) => (
        <span className="font-mono font-medium text-gray-800">
          ${val.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      width: 90,
      sortable: true,
      render: (val) => val ? (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[val]}`}>
          {val}
        </span>
      ) : null,
    },
  ];

  return (
    <div className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          react-flexi-table <span className="text-blue-500">Demo</span>
        </h1>
        <p className="text-sm text-gray-500">120 rows · live dev preview</p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 rounded accent-blue-500"
            checked={showFilters} onChange={e => setShowFilters(e.target.checked)} />
          Column filters
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 rounded accent-blue-500"
            checked={showFooter} onChange={e => setShowFooter(e.target.checked)} />
          Footer summary
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 rounded accent-blue-500"
            checked={showRowDetail} onChange={e => setShowRowDetail(e.target.checked)} />
          Row details
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 rounded accent-blue-500"
            checked={rowSelection} onChange={e => setRowSelection(e.target.checked)} />
          Row selection
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600 font-medium cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 rounded accent-blue-500"
            checked={showCollapsible} onChange={e => setShowCollapsible(e.target.checked)} />
          Collapsible tree
        </label>
        {rowSelection && (
          <span className="text-sm text-gray-500 font-medium">
            {selectedKeys.length} selected
          </span>
        )}
        <div className="ml-auto flex gap-2">
          {['tailwind', 'bootstrap'].map(fw => (
            <button
              key={fw}
              onClick={() => setFramework(fw)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors
                ${framework === fw
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {fw}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <AdvancedTable
        data={DATA}
        columns={COLUMNS}
        uiFramework={framework}
        enableSorting={true}
        enableGlobalSearch={true}
        enableFiltering={showFilters}
        enablePagination={true}
        defaultPageSize={10}
        pageSizeOptions={[10, 25, 50]}
        enableFooter={showFooter}
        footerSummaryConfig={{ enabled: showFooter, showColumnSummaries: true }}
        globalSearchPlaceholder="Search employees..."
        showRowDetail={showRowDetail}
        enableRowSelection={rowSelection}
        selectedRowKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
      />

      {/* Collapsible Tree Table */}
      {showCollapsible && (
        <div className="mt-10">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              Collapsible <span className="text-emerald-500">Tree Table</span>
            </h2>
            <p className="text-sm text-gray-500">
              Expand departments and teams · 3 levels deep · sorted by name
            </p>
          </div>
          <AdvancedTable
            data={TREE_DATA}
            columns={TREE_COLUMNS}
            uiFramework={framework}
            enableSorting={true}
            enableGlobalSearch={true}
            enableCollapsible={true}
            defaultExpandedKeys={[1, 11]}
            indentSize={24}
            maxNestingDepth={3}
            enablePagination={false}
          />
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
