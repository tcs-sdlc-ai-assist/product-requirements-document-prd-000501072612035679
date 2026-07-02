import { useState, useRef, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Dropdown — click-triggered dropdown menu
   ─────────────────────────────────────────── */

/**
 * Chevron-down icon for the default trigger.
 *
 * @returns {JSX.Element}
 */
function ChevronDown() {
  return (
    <svg
      className="w-4 h-4 ml-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/**
 * Dropdown — a click-triggered menu with a custom trigger.
 *
 * The menu is absolutely positioned below the trigger, with a glassmorphism
 * surface (`bg-surface-raised backdrop-blur`), rounded-xl, shadow-xl, and
 * a min-width of 200px. Closes on outside click and Escape.
 *
 * Each item in the `items` array may have:
 * - `label` (string, required)
 * - `icon` (React node, optional)
 * - `onClick` (function, required)
 * - `danger` (boolean, optional — renders the label in red)
 *
 * @param {{
 *   trigger: import('react').ReactNode,
 *   items: { label: string, icon?: import('react').ReactNode, onClick: () => void, danger?: boolean }[],
 *   align?: 'left' | 'right',
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export default function Dropdown({ trigger, items, align, className }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);
  const close = useCallback(() => setOpen(false), []);

  /**
   * Close on outside click.
   */
  useEffect(() => {
    if (!open) return;

    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        close();
      }
    }

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, close]);

  /**
   * Close on Escape.
   */
  useEffect(() => {
    if (!open) return;

    function handleKey(e) {
      if (e.key === 'Escape') {
        close();
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, close]);

  const alignment = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={containerRef} className={`relative inline-block ${className || ''}`.trim()}>
      {/* Trigger */}
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center text-sm text-foreground hover:text-primary transition-colors"
        aria-haspopup="true"
        aria-expanded={open}
      >
        {trigger}
        <ChevronDown />
      </button>

      {/* Menu */}
      {open && (
        <div
          role="menu"
          className={`
            absolute top-full mt-2 ${alignment}
            min-w-[200px] z-50
            bg-surface-raised/90 backdrop-blur
            border border-border rounded-xl shadow-xl
            py-1
          `.trim()}
        >
          {items.map((item, idx) => (
            <button
              key={item.label || idx}
              type="button"
              role="menuitem"
              onClick={() => {
                item.onClick();
                close();
              }}
              className={`
                w-full flex items-center gap-3
                px-4 py-2 text-sm
                hover:bg-surface transition-colors
                ${item.danger ? 'text-red-400' : 'text-foreground'}
              `.trim()}
            >
              {item.icon && <span className="w-4 h-4 shrink-0">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

Dropdown.propTypes = {
  trigger: PropTypes.node.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.node,
      onClick: PropTypes.func.isRequired,
      danger: PropTypes.bool,
    }),
  ).isRequired,
  align: PropTypes.oneOf(['left', 'right']),
  className: PropTypes.string,
};
