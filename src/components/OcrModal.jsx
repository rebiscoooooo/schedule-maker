import React from 'react';
import { useSchedule } from '../context/ScheduleContext';

export default function OcrModal() {
  const { ocrModal } = useSchedule();

  if (!ocrModal.visible) return null;

  const progressPct = Math.max(5, Math.min(100, ocrModal.progress || 10));

  return (
    <div id="ocr-progress-container" className="lg-modal-backdrop" role="dialog" aria-modal="true">
      <div className="lg-surface lg-modal-card p-6 max-w-sm w-full text-center space-y-4">
        <div
          className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-xl animate-pulse"
          style={{
            background: 'var(--lg-accent-soft)',
            border: '1px solid var(--lg-accent-border)',
            color: 'var(--lg-accent-text)',
          }}
        >
          <i className="fa-solid fa-wand-magic-sparkles"></i>
        </div>

        <div className="space-y-1">
          <h4 className="text-sm font-bold lg-text-primary">Scanning Document</h4>
          <p id="ocr-progress-status" className="text-xs lg-text-secondary">
            {ocrModal.status || 'Initializing OCR Engine...'}
          </p>
        </div>

        <div
          className="w-full rounded-full h-2 overflow-hidden border"
          style={{ background: 'var(--lg-pill-track)', borderColor: 'var(--lg-border-subtle)' }}
        >
          <div
            id="ocr-progress-bar"
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #38bdf8, #007aff)',
            }}
          ></div>
        </div>
        <div className="text-[11px] font-mono lg-text-muted">{progressPct}%</div>
      </div>
    </div>
  );
}
