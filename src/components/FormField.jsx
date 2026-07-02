import PropTypes from 'prop-types';
import { useId } from 'react';

/**
 * FormField — labelled form control with error, helper, and required marker.
 *
 * Renders a label bound to the child input via htmlFor/id. The child input
 * must accept an `id` prop (the field passes it through). On error the input
 * receives aria-invalid="true" and aria-describedby pointing to the error
 * message, which carries role="alert".
 *
 * @param {string} label - visible label text
 * @param {string} name - field name (used for auto-id fallback)
 * @param {string} error - error message (truthy = error state)
 * @param {boolean} required - show required asterisk
 * @param {string} helper - helper text below the field
 * @param {React.ReactNode} children - the input/textarea/select element
 * @param {string} className - additional classes on the wrapper
 */
function FormField({
  label,
  name,
  error,
  required = false,
  helper,
  children,
  className = '',
}) {
  const autoId = useId();
  const fieldId = name ? `field-${name}` : autoId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;

  const describedBy = [
    error ? errorId : null,
    helper ? helperId : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="text-error ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {typeof children === 'function'
        ? children({
            id: fieldId,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy || undefined,
            'aria-required': required ? true : undefined,
            className: `w-full rounded-xl bg-surface border px-4 py-2.5 text-sm text-foreground placeholder:text-muted transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0 ${
              error
                ? 'border-error focus:ring-error'
                : 'border-border hover:border-muted focus:border-primary-500'
            }`,
          })
        : children}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-error mt-0.5">
          {error}
        </p>
      )}

      {helper && !error && (
        <p id={helperId} className="text-xs text-muted mt-0.5">
          {helper}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string,
  error: PropTypes.string,
  required: PropTypes.bool,
  helper: PropTypes.string,
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  className: PropTypes.string,
};

export default FormField;
