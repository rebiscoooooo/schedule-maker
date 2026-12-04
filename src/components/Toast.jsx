import React from 'react';
import { useSchedule } from '../context/ScheduleContext';

export default function Toast() {
  const { toast, hideToast } = useSchedule();

  let iconClass = 'fa-solid fa-circle-info';
  let iconColor = 'var(--lg-accent)';

  if (toast.type === 'success') {
    iconClass = 'fa-solid fa-circle-check';
    iconColor = 'var(--lg-success)';
  } else if (toast.type === 'danger') {
    iconClass = 'fa-solid fa-triangle-exclamation';
    iconColor = 'var(--lg-danger)';
  } else if (toast.type === 'warning') {
    iconClass = 'fa-solid fa-circle-exclamation';
    iconColor = 'var(--lg-warning)';
  }

  return (
    <div
      id="toast-notification"
      className={`lg-surface px-4 py-3 flex items-center gap-3 max-w-sm rounded-2xl ${
        toast.visible ? 'show' : ''
      }`}
    >
      <i id="toast-icon" className={`${iconClass} text-base shrink-0`} style={{ color: iconColor }}></i>
      <div id="toast-message" className="text-xs font-medium lg-text-primary leading-snug">
        {toast.message}
      </div>
      <button
        type="button"
        onClick={hideToast}
        className="text-[11px] lg-text-muted hover:lg-text-primary ml-1 shrink-0"
        aria-label="Dismiss notification"
      >
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}
