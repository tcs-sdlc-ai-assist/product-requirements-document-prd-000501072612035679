import PropTypes from 'prop-types';

/**
 * Variant lookup map for StatusBadge — tonal backgrounds with matching text.
 * Each variant uses a low-opacity background (e.g. bg-success/10) for the
 * tonal pill effect required by design-modern.
 */
const variantClasses = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  info: 'bg-info/10 text-info',
  neutral: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
};

/**
 * StatusBadge — vivid tonal pill for status labels.
 *
 * @param {'success'|'warning'|'error'|'info'|'neutral'} variant - status variant
 * @param {React.ReactNode} children - badge label
 * @param {string} className - additional classes
 */
function StatusBadge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      role="status"
      className={`
        inline-flex items-center rounded-full px-3 py-1 text-xs font-medium
        ${variantClasses[variant]}
        ${className}
      `.replace(/\s+/g, ' ').trim()}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'neutral']),
  children: PropTypes.node,
  className: PropTypes.string,
};

export default StatusBadge;
