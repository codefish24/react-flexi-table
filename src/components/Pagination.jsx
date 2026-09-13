import React from 'react';
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight } from './icons';

export function PageNumbers({ currentPage, totalPages, onPageChange, styles }) {
  // totalPages is null in server mode when the total row count is unknown
  if (totalPages == null || totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const rangeStart = Math.max(2, currentPage - delta);
  const rangeEnd = Math.min(totalPages - 1, currentPage + delta);

  pages.push(1);
  if (rangeStart > 2) pages.push('ellipsis-start');
  for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);
  if (rangeEnd < totalPages - 1) pages.push('ellipsis-end');
  if (totalPages > 1) pages.push(totalPages);

  return (
    <>
      {pages.map(p =>
        typeof p === 'string' ? (
          <span key={p} style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#9CA3AF' }} aria-hidden="true">&hellip;</span>
        ) : (
          <button
            key={p}
            type="button"
            className={p === currentPage ? styles.paginationButtonActive : styles.paginationButton}
            onClick={() => onPageChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}
    </>
  );
}

export function Pagination({
  totalRows,
  startRow,
  endRow,
  currentPage,
  totalPages,
  hasNextPage,
  pageSize,
  pageSizeOptions,
  showFirstPageButton = true,
  showLastPageButton = true,
  styles,
  onPageChange,
  onPageSizeChange,
}) {
  // Options may be plain numbers or { value, label } objects (e.g. -1 → 'All').
  // Entries without a usable value are dropped (they would produce NaN), and
  // the current page size is always included so the select never renders blank.
  const normalizedOptions = (() => {
    const seen = new Set();
    const options = [];
    const push = (value, label) => {
      if (!Number.isFinite(value) || (value !== -1 && value <= 0) || seen.has(value)) return;
      seen.add(value);
      options.push({ value, label });
    };
    pageSizeOptions.forEach(opt => {
      if (opt != null && typeof opt === 'object') push(opt.value, opt.label);
      else push(opt, `${opt} / page`);
    });
    if (Number.isFinite(pageSize)) push(pageSize, pageSize === -1 ? 'All' : `${pageSize} / page`);
    return options;
  })();
  const isFirstPage = currentPage === 1;
  const isLastPage = totalPages != null
    ? currentPage === totalPages
    : !hasNextPage; // unknown total — infer from a full page of rows

  return (
    <div className={styles.pagination}>
      <span className={styles.paginationInfo}>
        {endRow === 0
          ? 'No results'
          : totalRows == null
            ? `Showing ${startRow}–${endRow}`
            : `Showing ${startRow}–${endRow} of ${totalRows}`}
      </span>
      <div className={styles.paginationControls}>
        <select
          className={styles.paginationSelect}
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Rows per page"
        >
          {normalizedOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {showFirstPageButton && (
          <button type="button" className={styles.paginationButton}
            onClick={() => onPageChange(1)} disabled={isFirstPage} aria-label="First page">
            <IconChevronsLeft />
          </button>
        )}
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(currentPage - 1)} disabled={isFirstPage} aria-label="Previous page">
          <IconChevronLeft />
        </button>
        <PageNumbers currentPage={currentPage} totalPages={totalPages}
          onPageChange={onPageChange} styles={styles} />
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(currentPage + 1)} disabled={isLastPage} aria-label="Next page">
          <IconChevronRight />
        </button>
        {showLastPageButton && totalPages != null && (
          <button type="button" className={styles.paginationButton}
            onClick={() => onPageChange(totalPages)} disabled={isLastPage} aria-label="Last page">
            <IconChevronsRight />
          </button>
        )}
      </div>
    </div>
  );
}
