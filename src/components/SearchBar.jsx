import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   SearchBar — search input with icon + clear
   ─────────────────────────────────────────── */

/**
 * Magnifying-glass search icon, left-inset.
 *
 * @returns {JSX.Element}
 */
function SearchIcon() {
  return (
    <svg
      className="w-4 h-4 text-muted"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

/**
 * X icon for the clear button.
 *
 * @returns {JSX.Element}
 */
function ClearIcon() {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * SearchBar — a rounded-full search input with a left-inset magnifying-glass
 * icon and a clear (X) button that appears when the input has a value.
 *
 * @param {{
 *   value: string,
 *   onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
 *   onClear?: () => void,
 *   placeholder?: string,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export default function SearchBar({ value, onChange, onClear, placeholder, className }) {
  const hasValue = value && value.length > 0;

  return (
    <div
      className={`
        relative flex items-center
        bg-surface-raised border border-border
        rounded-full
        transition-shadow focus-within:ring-2 focus-within:ring-primary-500/30 focus-within:border-primary-500
        ${className || ''}
      `.trim()}
    >
      {/* Left search icon */}
      <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
        <SearchIcon />
      </span>

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder || 'Search...'}
        className="
          w-full bg-transparent
          pl-10 pr-10 py-2.5
          text-sm text-foreground placeholder:text-muted
          outline-none
        "
        aria-label={placeholder || 'Search'}
      />

      {/* Clear button — visible only when there is a value */}
      {hasValue && (
        <button
          type="button"
          onClick={onClear}
          className="
            absolute right-3 top-1/2 -translate-y-1/2
            p-1 rounded-full
            text-muted hover:text-foreground hover:bg-surface
            transition-colors
          "
          aria-label="Clear search"
        >
          <ClearIcon />
        </button>
      )}
    </div>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};
