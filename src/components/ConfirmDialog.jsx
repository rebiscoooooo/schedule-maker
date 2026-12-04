import React from 'react';
import { useSchedule } from '../context/ScheduleContext';

export default function ConfirmDialog() {
  const { confirmDialog, closeConfirm } = useSchedule();

  if (!confirmDialog.open) return null;

  const handleConfirm = () => {
    const fn = confirmDialog.onConfirm;
    closeConfirm();
    if (typeof fn === 'function') fn();
  };

  return (
    <div
      className="lg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={closeConfirm}
    >
      <div
        className="lg-surface lg-modal-card p-6 max-w-sm w-full text-center space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-lg"
          style={{
            background: confirmDialog.tone === 'danger' ? 'var(--lg-danger-soft)' : 'var(--lg-accent-soft)',
            color: confirmDialog.tone === 'danger' ? 'var(--lg-danger)' : 'var(--lg-accent-text)',
            border: '1px solid var(--lg-border)',
          }}
        >
          <i
            className={
              confirmDialog.tone === 'danger'
                ? 'fa-solid fa-triangle-exclamation'
                : 'fa-solid fa-circle-question'
            }
          ></i>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-bold lg-text-primary tracking-tight">
            {confirmDialog.title}
          </h3>
          <p className="text-xs lg-text-secondary leading-relaxed">
            {confirmDialog.message}
          </p>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={closeConfirm}
            className="lg-btn lg-btn-glass flex-1 py-2.5 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`lg-btn flex-1 py-2.5 text-xs ${
              confirmDialog.tone === 'danger' ? 'lg-btn-danger font-bold' : 'lg-btn-primary'
            }`}
          >
            {confirmDialog.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
