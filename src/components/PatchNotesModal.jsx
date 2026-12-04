import React, { useState, useEffect } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { CURRENT_VERSION, GITHUB_REPO_URL, PATCH_NOTES } from '../constants/patchNotes';

const BADGE_STYLES = {
  New: {
    bg: 'rgba(10, 132, 255, 0.16)',
    border: 'rgba(56, 160, 255, 0.36)',
    color: 'var(--lg-accent-text)',
  },
  Improved: {
    bg: 'rgba(48, 209, 88, 0.14)',
    border: 'rgba(48, 209, 88, 0.32)',
    color: '#34d399',
  },
  Fixed: {
    bg: 'rgba(255, 159, 10, 0.14)',
    border: 'rgba(255, 159, 10, 0.32)',
    color: '#fbbf24',
  },
};

export default function PatchNotesModal() {
  const { patchNotesOpen, setPatchNotesOpen } = useSchedule();
  const [filter, setFilter] = useState('all'); // 'all' | 'latest' | 'previous'

  useEffect(() => {
    if (!patchNotesOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPatchNotesOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [patchNotesOpen, setPatchNotesOpen]);

  if (!patchNotesOpen) return null;

  const visibleNotes = PATCH_NOTES.filter((entry) => {
    if (filter === 'latest') return entry.isLatest;
    if (filter === 'previous') return !entry.isLatest;
    return true;
  });

  return (
    <div
      className="lg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Patch Notes and Release History"
      onClick={() => setPatchNotesOpen(false)}
    >
      <div
        className="lg-surface lg-modal-card p-5 sm:p-6 max-w-2xl w-full max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 pb-4 border-b shrink-0"
          style={{ borderColor: 'var(--lg-border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-[13px] overflow-hidden shrink-0"
              style={{
                border: '1px solid var(--lg-border-strong)',
                boxShadow: '0 6px 16px -4px rgba(10, 132, 255, 0.35)',
              }}
            >
              <img
                src="/logo.png"
                alt="JS — Jay Sched"
                className="w-full h-full object-cover block"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold lg-text-primary tracking-tight">
                  Patch Notes
                </h3>
                <span
                  className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: 'var(--lg-accent-soft)',
                    color: 'var(--lg-accent-text)',
                    border: '1px solid var(--lg-accent-border)',
                  }}
                >
                  {CURRENT_VERSION}
                </span>
              </div>
              <p className="text-[11px] lg-text-muted mt-0.5">
                Release history &amp; version updates from GitHub commits
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPatchNotesOpen(false)}
            className="lg-btn lg-btn-glass w-8 h-8 rounded-full shrink-0"
            aria-label="Close patch notes"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Version Filter Segmented Control */}
        <div className="py-3.5 shrink-0">
          <div className="lg-segmented">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`lg-segmented-item ${filter === 'all' ? 'active' : ''}`}
            >
              All Versions ({PATCH_NOTES.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('latest')}
              className={`lg-segmented-item ${filter === 'latest' ? 'active' : ''}`}
            >
              New Version ({CURRENT_VERSION})
            </button>
            <button
              type="button"
              onClick={() => setFilter('previous')}
              className={`lg-segmented-item ${filter === 'previous' ? 'active' : ''}`}
            >
              Previous Versions ({PATCH_NOTES.length - 1})
            </button>
          </div>
        </div>

        {/* Scrollable Release Timeline */}
        <div className="overflow-y-auto space-y-3.5 pr-0.5 flex-1">
          {visibleNotes.map((release) => (
            <article
              key={release.version}
              className="lg-surface-subtle p-4 rounded-2xl space-y-3 border"
              style={{
                borderColor: release.isLatest ? 'var(--lg-accent-border)' : 'var(--lg-border-subtle)',
              }}
            >
              {/* Release Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold lg-text-primary">
                    {release.version}
                  </span>
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      background: release.isLatest ? 'var(--lg-accent)' : 'var(--lg-pill-track)',
                      color: release.isLatest ? '#ffffff' : 'var(--lg-text-secondary)',
                      border: release.isLatest ? 'none' : '1px solid var(--lg-border-subtle)',
                    }}
                  >
                    {release.tag}
                  </span>
                </div>
                <span className="text-[11px] lg-text-muted font-medium">{release.date}</span>
              </div>

              <div>
                <h4 className="text-[13.5px] font-bold lg-text-primary tracking-tight">
                  {release.title}
                </h4>
                <p className="text-[11.5px] lg-text-secondary mt-0.5 leading-relaxed">
                  {release.summary}
                </p>
              </div>

              {/* Categorized Change Items */}
              <ul className="space-y-2 pt-1">
                {release.changes.map((change, idx) => {
                  const style = BADGE_STYLES[change.type] || BADGE_STYLES.New;
                  return (
                    <li key={idx} className="flex items-start gap-2.5 text-[11.5px] leading-relaxed">
                      <span
                        className="text-[9.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md shrink-0 mt-0.5"
                        style={{
                          background: style.bg,
                          border: `1px solid ${style.border}`,
                          color: style.color,
                        }}
                      >
                        {change.type}
                      </span>
                      <span className="lg-text-secondary">{change.text}</span>
                    </li>
                  );
                })}
              </ul>

              {/* Referenced GitHub Commits */}
              {release.commits && release.commits.length > 0 && (
                <div
                  className="pt-2.5 border-t flex flex-wrap items-center gap-1.5"
                  style={{ borderColor: 'var(--lg-border-subtle)' }}
                >
                  <span className="text-[10px] lg-text-muted mr-1 flex items-center gap-1">
                    <i className="fa-brands fa-github"></i> Commits:
                  </span>
                  {release.commits.map((commit) => (
                    <a
                      key={commit.hash}
                      href={`${GITHUB_REPO_URL}/commit/${commit.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={commit.message}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-md border transition-colors hover:lg-text-accent"
                      style={{
                        background: 'var(--lg-pill-track)',
                        borderColor: 'var(--lg-border-subtle)',
                        color: 'var(--lg-text-secondary)',
                      }}
                    >
                      {commit.hash}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Footer */}
        <div
          className="pt-4 mt-4 border-t flex flex-wrap items-center justify-between gap-2 shrink-0"
          style={{ borderColor: 'var(--lg-border-subtle)' }}
        >
          <a
            href={`${GITHUB_REPO_URL}/commits/main`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium lg-text-accent hover:underline flex items-center gap-1.5"
          >
            <i className="fa-brands fa-github"></i>
            <span>View Full GitHub Commit History</span>
            <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
          </a>

          <button
            type="button"
            onClick={() => setPatchNotesOpen(false)}
            className="lg-btn lg-btn-primary py-2 px-4 text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
