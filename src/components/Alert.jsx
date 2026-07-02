import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Alert — contextual feedback banner
   ─────────────────────────────────────────── */

/* ── Variant → icon ── */

/**
 * Info circle icon.
 *
 * @returns {JSX.Element}
 */
function IconInfo() {
  return (
    <svg
      className="w-5 h-5 shrink-0 text-blue-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

/**
 * Check-circle icon for success.
 *
 * @returns {JSX.Element}
 */
function IconSuccess() {
  return (
    <svg
      className="w-5 h-5 shrink-0 text-emerald-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

/**
 * Alert-triangle icon for warning.
 *
 * @returns {JSX.Element}
 */
function IconWarning() {
  return (
    <svg
      className="w-5 h-5 shrink-0 text-amber-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

/**
 * X-circle icon for error.
 *
 * @returns {JSX.Element}
 */
function IconError() {
  return (
    <svg
      className="w-5 h-5 shrink-0 text-red-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}

/**
 * X icon for dismiss button.
 *
 * @returns {JSX.Element}
 */
function IconClose() {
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

/* ── Variant maps ── */

const variantIcons = {
  info: IconInfo,
  success: IconSuccess,
  warning: IconWarning,
  error: IconError,
};

const variantBorder = {
  info: 'border-l-blue-400',
  success: 'border-l-emerald-400',
  warning: 'border-l-amber-400',
  error: 'border-l-red-400',
};

const variantBg = {
  info: 'bg-blue-400/10',
  success: 'bg-emerald-400/10',
  warning: 'bg-amber-400/10',
  error: 'bg-red-400/10',
};

/**
 * Alert — a contextual feedback banner with a left border accent,
 * tinted background, icon, message, and optional dismiss button.
 *
 * @param {{
 *   variant?: 'info' | 'warning' | 'error' | 'success',
 *   message?: string,
 *   dismissible?: boolean,
 *   onDismiss?: () => void,
 *   className?: string,
 *   children?: import('react').ReactNode,
 * }} props
 * @returns {JSX.Element}
 */
export default function Alert({
  variant,
  message,
  dismissible,
  onDismiss,
  className,
  children,
}) {
  const v = variant || 'info';
  const Icon = variantIcons[v] || IconInfo;

  return (
    <div
      role="alert"
      className={`
        flex items-start gap-3 p-4
        ${variantBg[v] || variantBg.info}
        border border-border rounded-lg
        border-l-4 ${variantBorder[v] || variantBorder.info}
        ${className || ''}
      `.trim()}
    >
      <Icon />
      <div className="flex-1 text-sm text-foreground leading-snug">
        {message && <p>{message}</p>}
        {children}
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 p-0.5 rounded-md text-muted hover:text-foreground hover:bg-surface transition-colors"
          aria-label="Dismiss alert"
        >
          <IconClose />
        </button>
      )}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['info', 'warning', 'error', 'success']),
  message: PropTypes.string,
  dismissible: PropTypes.bool,
  onDismiss: PropTypes.func,
  className: PropTypes.string,
  children: PropTypes.node,
};
