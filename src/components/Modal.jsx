import PropTypes from 'prop-types';
import { useEffect, useRef, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

/**
 * Modal — full accessibility contract: role="dialog", aria-modal, focus trap,
 * ESC to close, overlay click to close, body scroll lock, focus restore.
 *
 * Rendered via createPortal to document.body.
 *
 * @param {boolean} isOpen - whether the modal is visible
 * @param {function} onClose - close callback
 * @param {string} title - modal title (used for aria-labelledby)
 * @param {React.ReactNode} children - modal body content
 * @param {'sm'|'md'|'lg'} size - max-width preset
 */
function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleId = useRef(
    `modal-title-${Math.random().toString(36).substring(2, 9)}`
  ).current;

  // Track whether we've mounted to avoid SSR issues
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Save the previously focused element before opening
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
    }
  }, [isOpen]);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  // Focus trap: find all focusable elements inside the modal
  const getFocusableElements = useCallback(() => {
    if (!contentRef.current) return [];
    const selectors = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ];
    return contentRef.current.querySelectorAll(selectors.join(','));
  }, []);

  // Focus the first focusable element on open
  useEffect(() => {
    if (!isOpen) return;
    // Small delay to allow the portal to render
    const timer = setTimeout(() => {
      const focusables = getFocusableElements();
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        contentRef.current?.focus();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, getFocusableElements]);

  // Focus restore on close
  useEffect(() => {
    if (!isOpen && previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  // ESC key handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
      // Focus trap: tab cycling
      if (e.key === 'Tab') {
        const focusables = getFocusableElements();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, getFocusableElements]);

  // Overlay click handler
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) {
      onClose();
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      aria-hidden="false"
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`
          bg-surface rounded-2xl shadow-xl
          ${sizeClasses[size]}
          w-full p-6
          outline-none
        `.replace(/\s+/g, ' ').trim()}
      >
        {title && (
          <h2 id={titleId} className="text-lg font-semibold text-foreground mb-4">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default Modal;
