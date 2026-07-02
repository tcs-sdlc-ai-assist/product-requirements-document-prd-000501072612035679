import PropTypes from 'prop-types';

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
};

/**
 * LoadingSpinner — animated spinner SVG with currentColor, 24x24 viewBox.
 *
 * Uses animate-spin for the rotation. An optional `label` provides a
 * screen-reader-accessible description (rendered as visually-hidden text).
 *
 * @param {'sm'|'md'|'lg'} size - spinner size
 * @param {string} className - additional classes
 * @param {string} label - accessible label for screen readers (default "Loading")
 */
function LoadingSpinner({ size = 'md', className = '', label = 'Loading' }) {
  return (
    <span role="status" aria-label={label} className={`inline-flex ${className}`.trim()}>
      <svg
        className={`animate-spin text-current ${sizeClasses[size]}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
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
      <span className="sr-only">{label}</span>
    </span>
  );
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
  label: PropTypes.string,
};

export default LoadingSpinner;
