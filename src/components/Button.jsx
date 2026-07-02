import PropTypes from 'prop-types';

/**
 * Variant lookup map for Button — centralized so styles stay consistent.
 * primary: gradient brand bg, shadow, hover lift
 * secondary: glass surface, border, hover solid
 * ghost: transparent, hover surface
 */
const variantClasses = {
  primary:
    'bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5',
  secondary:
    'bg-surface-raised/80 backdrop-blur border border-border text-foreground hover:bg-surface-raised',
  ghost: 'text-foreground hover:bg-surface-raised',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-base gap-2',
  lg: 'px-7 py-3.5 text-lg gap-2.5',
};

/**
 * Button — shared primitive with variant/size lookup maps.
 *
 * @param {'primary'|'secondary'|'ghost'} variant - visual variant
 * @param {'sm'|'md'|'lg'} size - size preset
 * @param {boolean} disabled - disabled state
 * @param {boolean} loading - loading state (shows spinner, disables)
 * @param {function} onClick - click handler
 * @param {React.ReactNode} children - button content
 * @param {'button'|'submit'|'reset'} type - HTML button type
 * @param {string} className - additional classes
 */
function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  children,
  type = 'button',
  className = '',
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center rounded-full font-medium
        transition-all duration-200 ease-out
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `.replace(/\s+/g, ' ').trim()}
    >
      {loading && (
        <svg
          className="animate-spin shrink-0"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
};

export default Button;
