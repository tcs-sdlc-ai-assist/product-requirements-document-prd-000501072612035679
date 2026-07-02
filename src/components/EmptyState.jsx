import PropTypes from 'prop-types';
import Button from './Button';

/**
 * EmptyState — centered placeholder for empty collections or no-results.
 *
 * Renders an optional thin-stroke icon (48x48, muted), a title, a description,
 * and an optional action button.
 *
 * @param {React.ReactNode} icon - optional inline SVG icon (48x48, muted stroke)
 * @param {string} title - heading text
 * @param {string} description - supporting text
 * @param {string} actionLabel - label for the optional action button
 * @param {function} onAction - click handler for the action button
 * @param {string} className - additional classes
 */
function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`.trim()}
    >
      {icon && (
        <div className="text-muted mb-4" aria-hidden="true">
          {icon}
        </div>
      )}

      {title && (
        <h3 className="text-lg font-semibold text-foreground mb-1">
          {title}
        </h3>
      )}

      {description && (
        <p className="text-sm text-muted max-w-sm mb-6">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string,
  description: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  className: PropTypes.string,
};

export default EmptyState;
