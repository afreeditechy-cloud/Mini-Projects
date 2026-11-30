import React from 'react';
import Modal from './Modal';
import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

/**
 * Confirmation dialog for destructive, important, or warning actions.
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // warning | danger | success
  children,
}) {
  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <AlertCircle size={28} />;
      case 'success':
        return <CheckCircle size={28} />;
      case 'warning':
      default:
        return <AlertTriangle size={28} />;
    }
  };

  const getConfirmButtonClass = () => {
    switch (type) {
      case 'danger':
        return 'btn-danger';
      case 'success':
        return 'btn-success';
      case 'warning':
      default:
        return 'btn-primary';
    }
  };

  const footer = (
    <>
      <button type="button" className="btn btn-secondary" onClick={onClose}>
        {cancelText}
      </button>
      <button
        type="button"
        className={`btn ${getConfirmButtonClass()}`}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} footer={footer} size="sm">
      <div className="confirm-dialog-content">
        <div className={`confirm-icon-box ${type}`}>{getIcon()}</div>
        <div className="confirm-dialog-title">{title}</div>
        <p className="confirm-dialog-text">{message}</p>
        {children && <div style={{ marginTop: '1rem', textAlign: 'left' }}>{children}</div>}
      </div>
    </Modal>
  );
}
