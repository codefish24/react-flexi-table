export function createTailwindStyles(fontFamily) {
  return {
    container: `${fontFamily} w-full`,
    card: 'bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden',
    searchContainer: 'px-6 pt-5 pb-4 border-b border-gray-100',
    searchWrapper: 'relative',
    searchInput: 'w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all',
    table: 'min-w-full',
    tableHeader: 'bg-gray-50 border-b border-gray-100',
    tableRow: 'border-b border-gray-50 hover:bg-blue-50/40 transition-colors duration-100',
    tableCell: 'px-6 py-3.5 text-gray-700',
    thCell: 'px-6 py-3.5 font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap',
    filterInput: 'mt-2 w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 normal-case tracking-normal font-normal transition-all',
    sortIcon: 'ml-1.5 inline-flex',
    sortButton: 'inline-flex items-center gap-1 cursor-pointer hover:text-blue-600 transition-colors font-semibold tracking-wider',
    emptyState: 'text-center py-16 text-gray-400',
    pagination: 'flex items-center justify-between px-6 py-4 border-t border-gray-100',
    paginationInfo: 'text-gray-400 font-medium',
    paginationControls: 'flex items-center gap-1',
    paginationButton: 'w-8 h-8 inline-flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors',
    paginationButtonActive: 'w-8 h-8 inline-flex items-center justify-center rounded-lg bg-blue-500 text-white font-semibold shadow-sm',
    paginationSelect: 'border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white text-gray-600 mr-2 cursor-pointer',
    rowDetail: 'text-red-500 text-xs mt-0.5 tracking-wide',
    selectionCell: 'w-11 px-2 py-3.5 text-center',
    selectionCheckbox: 'accent-blue-500',
    selectedRow: 'bg-blue-50/70',
    toolbar: 'flex flex-wrap items-center gap-3',
    toolbarActions: 'flex items-center gap-2',
    toolbarButton: 'inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-xl bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap',
    dropdownMenu: 'absolute right-0 z-20 mt-2 min-w-[180px] max-h-72 overflow-y-auto bg-white border border-gray-100 rounded-xl shadow-lg py-1.5',
    dropdownItem: 'flex items-center gap-2 px-3 py-1.5 text-gray-700 hover:bg-gray-50 cursor-pointer select-none',
    skeleton: 'h-3.5 rounded bg-gray-200 animate-pulse',
    skeletonWrapper: '',
  };
}

export function createBootstrapStyles(fontFamily) {
  return {
    container: `${fontFamily} w-100`,
    card: 'card border-0 rounded-4 overflow-hidden',
    searchContainer: 'px-4 pt-4 pb-3 border-bottom border-light-subtle bg-white',
    searchWrapper: 'position-relative',
    searchInput: 'form-control rounded-3 ps-5 bg-light border-light-subtle',
    table: 'table table-hover mb-0',
    tableHeader: 'border-bottom border-light-subtle',
    tableRow: 'border-bottom border-light-subtle',
    tableCell: 'align-middle px-4 py-3 text-secondary-emphasis',
    thCell: 'align-middle px-4 py-3 fw-semibold text-uppercase text-body-tertiary small bg-light bg-opacity-75 whitespace-nowrap',
    filterInput: 'form-control form-control-sm rounded-2 mt-1 border-light-subtle',
    sortIcon: 'ms-1',
    sortButton: 'd-inline-flex align-items-center gap-1 cursor-pointer user-select-none small fw-semibold',
    emptyState: 'text-center py-5 text-body-tertiary',
    pagination: 'd-flex align-items-center justify-content-between px-4 py-3 border-top border-light-subtle bg-white',
    paginationInfo: 'text-body-tertiary small fw-medium',
    paginationControls: 'd-flex align-items-center gap-1',
    paginationButton: 'btn btn-sm btn-light rounded-3 text-secondary border-0',
    paginationButtonActive: 'btn btn-sm btn-primary rounded-3 fw-semibold shadow-sm',
    paginationSelect: 'form-select form-select-sm rounded-3 border-light-subtle me-2',
    rowDetail: 'text-danger small',
    selectionCell: 'text-center align-middle px-2 py-3',
    selectionCheckbox: 'form-check-input',
    selectedRow: 'table-active',
    toolbar: 'd-flex flex-wrap align-items-center gap-2',
    toolbarActions: 'd-flex align-items-center gap-2',
    toolbarButton: 'btn btn-sm btn-outline-secondary rounded-3 d-inline-flex align-items-center gap-1 text-nowrap',
    dropdownMenu: 'dropdown-menu show end-0 mt-1 shadow-sm',
    dropdownItem: 'dropdown-item d-flex align-items-center gap-2',
    skeleton: 'placeholder col-8 rounded',
    skeletonWrapper: 'placeholder-glow',
  };
}

export function getFrameworkStyles(uiFramework, fontFamily) {
  return uiFramework === 'tailwind'
    ? createTailwindStyles(fontFamily)
    : createBootstrapStyles(fontFamily);
}
