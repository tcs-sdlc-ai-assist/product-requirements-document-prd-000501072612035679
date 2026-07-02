import { createContext, useCallback, useContext, useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Toast context + provider
   ─────────────────────────────────────────── */

/**
 * React context holding the toast dispatch function.
 *
 * @type {React.Context<((toast: ToastInput) => void) | null>}
 */
const ToastContext = createContext(null);

let toastId = 0;

/**
 * Generate a unique, stable id for each toast.
 *
 * @returns {number}
 */
function nextId() {
  toastId += 1;
  return toastId;
}

/* ── Icon SVGs ── */

/**
 * Check-circle icon for success toasts.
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
 * Alert-triangle icon for warning toasts.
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
 * X-circle icon for error toasts.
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
 * Info icon for info toasts.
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
 * X icon for the dismiss button.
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

/* ── Variant → icon mapping ── */

const variantIcons = {
  success: IconSuccess,
  warning: IconWarning,
  error: IconError,
  info: IconInfo,
};

/* ── Variant → border accent ── */

const variantBorder = {
  success: 'border-l-emerald-400',
  warning: 'border-l-amber-400',
  error: 'border-l-red-400',
  info: 'border-l-blue-400',
};

/* ── Single toast component ── */

/**
 * A single toast notification rendered inside the toast container.
 *
 * @param {{ id: number, variant: 'success' | 'warning' | 'error' | 'info', message: string, onDismiss: (id: number) => void }} props
 * @returns {JSX.Element}
 */
function ToastItem({ id, variant, message, onDismiss }) {
  const Icon = variantIcons[variant] || IconInfo;
  const ariaLive = variant === 'error' ? 'assertive' : 'polite';

  return (
    <div
      role="status"
      aria-live={ariaLive}
      className={`
        flex items-start gap-3 w-full max-w-sm p-4
        bg-surface-raised/90 backdrop-blur
        border border-border rounded-xl shadow-lg
        border-l-4 ${variantBorder[variant] || 'border-l-blue-400'}
        animate-slide-in
      `}
    >
      <Icon />
      <p className="flex-1 text-sm text-foreground leading-snug">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="shrink-0 p-0.5 rounded-md text-muted hover:text-foreground hover:bg-surface transition-colors"
        aria-label="Dismiss notification"
      >
        <IconClose />
      </button>
    </div>
  );
}

ToastItem.propTypes = {
  id: PropTypes.number.isRequired,
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info']).isRequired,
  message: PropTypes.string.isRequired,
  onDismiss: PropTypes.func.isRequired,
};

/* ── ToastProvider ── */

/**
 * ToastProvider — wraps the app and supplies the `useToast` hook.
 *
 * Renders a fixed toast container in the top-right corner. Toasts stack
 * vertically, auto-dismiss after 5 seconds, and can be dismissed manually.
 *
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  /**
   * Remove a toast by id and clear its timer.
   *
   * @param {number} id
   */
  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
  }, []);

  /**
   * Add a new toast. Auto-dismisses after 5 s.
   *
   * @param {ToastInput} toast
   */
  const addToast = useCallback(
    (toast) => {
      const id = nextId();
      const variant = toast.variant || 'info';
      const message = toast.message || '';

      setToasts((prev) => [...prev, { id, variant, message }]);

      timersRef.current[id] = setTimeout(() => {
        dismiss(id);
      }, 5000);
    },
    [dismiss],
  );

  // Cleanup all timers on unmount.
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  return (
    <ToastContext.Provider value={addToast}>
      {children}

      {/* Toast container — fixed top-right */}
      <div
        aria-label="Notifications"
        className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem
              id={t.id}
              variant={t.variant}
              message={t.message}
              onDismiss={dismiss}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/* ── useToast hook ── */

/**
 * Hook to dispatch toast notifications from any component inside
 * the ToastProvider tree.
 *
 * @returns {(toast: ToastInput) => void}
 *
 * @typedef {{ variant?: 'success' | 'warning' | 'error' | 'info', message: string }} ToastInput
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
