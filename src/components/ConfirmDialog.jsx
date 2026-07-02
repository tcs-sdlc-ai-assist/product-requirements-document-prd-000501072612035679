import PropTypes from 'prop-types';
import Modal from './Modal';
import Button from './Button';

/**
 * ConfirmDialog — confirmation prompt built on Modal.
 *
 * Renders a title, message, and two action buttons (confirm + cancel).
 * The confirm button uses the danger variant (bg-error) by default, or
 * the primary variant for non-destructive confirmations.
 *
 * @param {boolean} isOpen - whether the dialog is visible
 * @param {function} onClose - close callback (cancel)
 * @param {function} onConfirm - confirm action callback
 * @param {string} title - dialog title
 * @param {string} message - body text
 * @param {string} confirmLabel - confirm button text (default "Confirm")
 * @param {string} cancelLabel - cancel button text (default "Cancel")
 * @param {'danger'|'default'} variant - confirm button style
 */
function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm',
  message = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
}) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const confirmVariant = variant === 'danger' ? 'primary' : 'primary';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      {message && (
        <p className="text-sm text-muted mb-6">{message}</p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" size="sm" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={confirmVariant}
          size="sm"
          onClick={handleConfirm}
          className={
            variant === 'danger'
              ? '!bg-error hover:!bg-error/90 !from-error !to-error'
              : ''
          }
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  variant: PropTypes.oneOf(['danger', 'default']),
};

export default ConfirmDialog;
