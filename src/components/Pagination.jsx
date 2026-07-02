import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Pagination — page navigation
   ─────────────────────────────────────────── */

/**
 * Chevron-left icon for Previous.
 *
 * @returns {JSX.Element}
 */
function ChevronLeft() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

/**
 * Chevron-right icon for Next.
 *
 * @returns {JSX.Element}
 */
function ChevronRight() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/**
 * Build the array of page-number entries with ellipsis gaps.
 *
 * Produces a compact range like [1, '...', 4, 5, 6, '...', 10].
 *
 * @param {number} current
 * @param {number} total
 * @returns {(number | string)[]}
 */
function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [];

  // Always show first page.
  pages.push(1);

  if (current > 3) {
    pages.push('...');
  }

  // Pages around current.
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push('...');
  }

  // Always show last page.
  if (total > 1) {
    pages.push(total);
  }

  return pages;
}

/**
 * Pagination — page navigation with Previous/Next buttons, page numbers,
 * ellipsis gaps, and a "Showing X–Y of N" summary.
 *
 * @param {{
 *   currentPage: number,
 *   totalPages: number,
 *   totalItems?: number,
 *   pageSize?: number,
 *   onPageChange: (page: number) => void,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className,
}) {
  if (totalPages <= 1) return null;

  const pages = buildPageNumbers(currentPage, totalPages);

  // Compute "Showing X–Y of N" when totalItems and pageSize are provided.
  const showSummary = totalItems !== undefined && pageSize !== undefined && totalItems > 0;
  const rangeStart = showSummary ? (currentPage - 1) * pageSize + 1 : null;
  const rangeEnd = showSummary ? Math.min(currentPage * pageSize, totalItems) : null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 ${className || ''}`.trim()}
    >
      {/* Summary */}
      {showSummary && (
        <p className="text-sm text-muted">
          Showing {rangeStart}–{rangeEnd} of {totalItems}
        </p>
      )}

      {/* Page controls */}
      <div className="flex items-center gap-1">
        {/* Previous */}
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="
            inline-flex items-center gap-1 px-3 py-2
            text-sm font-medium rounded-lg
            text-muted hover:text-foreground hover:bg-surface
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors
          "
          aria-label="Previous page"
        >
          <ChevronLeft />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Page numbers */}
        {pages.map((p, idx) => {
          if (p === '...') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="w-9 h-9 flex items-center justify-center text-sm text-muted select-none"
                aria-hidden="true"
              >
                …
              </span>
            );
          }

          const isActive = p === currentPage;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={isActive ? 'page' : undefined}
              className={`
                w-9 h-9 flex items-center justify-center
                text-sm font-medium rounded-full
                transition-colors
                ${
                  isActive
                    ? 'bg-primary text-white shadow-md'
                    : 'text-muted hover:text-foreground hover:bg-surface'
                }
              `.trim()}
            >
              {p}
            </button>
          );
        })}

        {/* Next */}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="
            inline-flex items-center gap-1 px-3 py-2
            text-sm font-medium rounded-lg
            text-muted hover:text-foreground hover:bg-surface
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors
          "
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight />
        </button>
      </div>
    </nav>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalItems: PropTypes.number,
  pageSize: PropTypes.number,
  onPageChange: PropTypes.func.isRequired,
  className: PropTypes.string,
};
