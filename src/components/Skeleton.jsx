import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Skeleton — animated loading placeholders
   ─────────────────────────────────────────── */

/**
 * Base skeleton class shared by all variants.
 */
const BASE = 'animate-pulse bg-surface-raised rounded';

/* ── Variant → default classes ── */

const variantClasses = {
  text: 'h-4 w-full',
  title: 'h-6 w-3/4',
  avatar: 'rounded-full',
  card: 'h-32 w-full',
  button: 'h-10 w-24 rounded-full',
};

/**
 * Skeleton — an animated pulse placeholder for loading states.
 *
 * Variants:
 * - `text` — a single line (h-4, full width)
 * - `title` — a heading line (h-6, 3/4 width)
 * - `avatar` — a circle (40×40 px, rounded-full)
 * - `card` — a card block (h-32, full width)
 * - `button` — a pill button (h-10, w-24, rounded-full)
 *
 * @param {{
 *   variant?: 'text' | 'title' | 'avatar' | 'card' | 'button',
 *   width?: string | number,
 *   height?: string | number,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export default function Skeleton({ variant, width, height, className }) {
  const v = variant || 'text';
  const base = variantClasses[v] || variantClasses.text;

  const style = {};
  if (width !== undefined) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height !== undefined) style.height = typeof height === 'number' ? `${height}px` : height;

  // For avatar variant, enforce a default 40×40 when no explicit dimensions given.
  if (v === 'avatar' && width === undefined && height === undefined) {
    style.width = '40px';
    style.height = '40px';
  }

  return (
    <div
      aria-hidden="true"
      className={`${BASE} ${base} ${className || ''}`.trim()}
      style={style}
    />
  );
}

Skeleton.propTypes = {
  variant: PropTypes.oneOf(['text', 'title', 'avatar', 'card', 'button']),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
};
