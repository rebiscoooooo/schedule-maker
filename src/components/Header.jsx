import React from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { CURRENT_VERSION } from '../constants/patchNotes';

export default function Header() {
  const {
    appSettings,
    updateSettings,
    clearAllClasses,
    totalSubjectCount,
    canUndo,
    canRedo,
    undo,
    redo,
    requestConfirm,
    setPatchNotesOpen,
  } = useSchedule();

  const isLight = appSettings.appAppearance === 'light';

  const handleToggleAppearance = () => {
    updateSettings({ appAppearance: isLight ? 'dark' : 'light' }, { skipHistory: true });
  };

  const handleClearAll = () => {
    if (totalSubjectCount === 0) return;
    requestConfirm({
      title: 'Clear Entire Schedule?',
      message: `This will permanently remove all ${totalSubjectCount} classes from your schedule. Your wallpaper design settings will stay intact.`,
      confirmLabel: 'Clear Schedule',
      tone: 'danger',
      onConfirm: clearAllClasses,
    });
  };

  return (
    <header className="lg-navbar px-4 sm:px-6 py-3.5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3.5">
      {/* Brand Identity */}
      <div className="flex items-center gap-3.5 w-full sm:w-auto justify-between sm:justify-start">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-[15px] flex items-center justify-center shrink-0 relative overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, rgba(56, 189, 248, 0.28) 0%, rgba(10, 132, 255, 0.16) 100%)',
              border: '1px solid var(--lg-accent-border)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 20px -6px rgba(10, 132, 255, 0.35)',
            }}
          >
            <i className="fa-solid fa-mobile-screen-button text-lg lg-text-accent"></i>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-[17px] sm:text-[19px] font-bold tracking-tight lg-text-primary leading-tight">
                Lock Screen Studio
              </h1>
              <span
                className="text-[9.5px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  background: 'var(--lg-accent-soft)',
                  color: 'var(--lg-accent-text)',
                  border: '1px solid var(--lg-accent-border)',
                }}
              >
                Liquid Glass
              </span>
            </div>
            <p className="text-[11px] lg-text-muted mt-0.5">
              1080×2412 HD Schedule Wallpaper &bull;{' '}
              <span className="lg-text-secondary font-medium">By Jay-ar S. De Guzman</span>
            </p>
          </div>
        </div>
      </div>

      {/* Upper Right Quick Utility Actions */}
      <div className="flex items-center gap-2 flex-wrap justify-end w-full sm:w-auto">
        {/* Undo / Redo Cluster */}
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'var(--lg-pill-track)' }}>
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            className="lg-btn py-1.5 px-2.5 text-xs lg-text-secondary hover:lg-text-primary rounded-lg"
            title="Undo customization (Ctrl+Z)"
          >
            <i className="fa-solid fa-rotate-left"></i>
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            className="lg-btn py-1.5 px-2.5 text-xs lg-text-secondary hover:lg-text-primary rounded-lg"
            title="Redo customization (Ctrl+Y)"
          >
            <i className="fa-solid fa-rotate-right"></i>
          </button>
        </div>

        {/* Dark / Light Liquid Glass Appearance Toggle */}
        <button
          type="button"
          onClick={handleToggleAppearance}
          className="lg-btn lg-btn-glass py-2 px-3 text-xs"
          title={`Switch to ${isLight ? 'Dark' : 'Light'} Liquid Glass appearance`}
        >
          <i className={`fa-solid ${isLight ? 'fa-moon text-indigo-500' : 'fa-sun text-amber-300'}`}></i>
          <span className="hidden md:inline">{isLight ? 'Dark' : 'Light'}</span>
        </button>

        {/* Clear All Schedule */}
        <button
          type="button"
          onClick={handleClearAll}
          disabled={totalSubjectCount === 0}
          className="lg-btn lg-btn-danger py-2 px-3 text-xs"
          title="Clear all schedule subjects"
        >
          <i className="fa-solid fa-trash-can"></i>
          <span>Clear All</span>
        </button>

        {/* Patch Notes Trigger (Upper Right) */}
        <button
          type="button"
          id="patchNotesBtn"
          onClick={() => setPatchNotesOpen(true)}
          className="lg-btn lg-btn-glass py-2 px-3 text-xs"
          title="View Patch Notes and version history"
        >
          <i className="fa-solid fa-clock-rotate-left lg-text-accent"></i>
          <span>Patch Notes</span>
          <span
            className="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-full leading-none"
            style={{
              background: 'var(--lg-accent-soft)',
              color: 'var(--lg-accent-text)',
              border: '1px solid var(--lg-accent-border)',
            }}
          >
            {CURRENT_VERSION}
          </span>
        </button>
      </div>
    </header>
  );
}
