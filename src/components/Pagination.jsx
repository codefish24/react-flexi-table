import React from 'react';
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight } from './icons';

export function PageNumbers({ currentPage, totalPages, onPageChange, styles }) {
  if (totalPages <= 1) return null;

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
  pageSize,
  pageSizeOptions,
  styles,
  onPageChange,
  onPageSizeChange,
}) {
  return (
    <div className={styles.pagination}>
      <span className={styles.paginationInfo}>
        {totalRows === 0 ? 'No results' : `Showing ${startRow}–${endRow} of ${totalRows}`}
      </span>
      <div className={styles.paginationControls}>
        <select
          className={styles.paginationSelect}
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Rows per page"
        >
          {pageSizeOptions.map(size => (
            <option key={size} value={size}>{size} / page</option>
          ))}
        </select>
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(1)} disabled={currentPage === 1} aria-label="First page">
          <IconChevronsLeft />
        </button>
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
          <IconChevronLeft />
        </button>
        <PageNumbers currentPage={currentPage} totalPages={totalPages}
          onPageChange={onPageChange} styles={styles} />
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
          <IconChevronRight />
        </button>
        <button type="button" className={styles.paginationButton}
          onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} aria-label="Last page">
          <IconChevronsRight />
        </button>
      </div>
    </div>
  );
}
