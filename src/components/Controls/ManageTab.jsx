import React, { useState } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { DAYS_OF_WEEK } from '../../constants/config';

export default function ManageTab() {
  const {
    scheduleData,
    startEditing,
    deleteClass,
    totalSubjectCount,
    loadSampleSchedule,
    setActiveTab,
  } = useSchedule();

  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();

  return (
    <div id="tab-manage" className="tab-content-panel space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold lg-text-primary">Configured Schedule</h3>
          <p className="text-[11px] lg-text-muted">
            {totalSubjectCount} {totalSubjectCount === 1 ? 'class' : 'classes'} across your week
          </p>
        </div>

        {totalSubjectCount > 0 && (
          <div className="relative sm:w-52">
            <i className="fa-solid fa-magnifying-glass text-[11px] lg-text-muted absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter subject or room..."
              className="lg-input text-xs py-1.5 pl-8"
            />
          </div>
        )}
      </div>

      <div id="schedule-manage-list" className="max-h-[380px] overflow-y-auto pr-0.5 space-y-3">
        {totalSubjectCount === 0 ? (
          <div className="lg-surface-subtle text-center py-9 px-4 space-y-3">
            <i className="fa-regular fa-calendar-xmark text-3xl lg-text-muted block"></i>
            <div className="space-y-1">
              <div className="text-xs font-semibold lg-text-primary">No Classes Added Yet</div>
              <p className="text-[11px] lg-text-muted max-w-xs mx-auto">
                Add classes manually, scan your COR/PDF, or load a sample schedule to explore Liquid Glass themes.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className="lg-btn lg-btn-primary py-2 px-3.5 text-xs"
              >
                <i className="fa-solid fa-plus"></i> Add Class
              </button>
              <button
                type="button"
                onClick={loadSampleSchedule}
                className="lg-btn lg-btn-glass py-2 px-3.5 text-xs"
              >
                <i className="fa-solid fa-sparkles lg-text-accent"></i> Load Sample
              </button>
            </div>
          </div>
        ) : (
          DAYS_OF_WEEK.map((day) => {
            const items = (scheduleData[day] || []).filter((item) => {
              if (!normalizedQuery) return true;
              return (
                item.subject.toLowerCase().includes(normalizedQuery) ||
                item.room.toLowerCase().includes(normalizedQuery) ||
                item.time.toLowerCase().includes(normalizedQuery) ||
                day.toLowerCase().includes(normalizedQuery)
              );
            });
            if (items.length === 0) return null;

            return (
              <div key={day} className="lg-surface-subtle p-3.5 rounded-2xl">
                <div
                  className="flex items-center justify-between pb-2 mb-2 border-b"
                  style={{ borderColor: 'var(--lg-border-subtle)' }}
                >
                  <span className="text-xs font-bold lg-text-primary tracking-wider flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{ background: 'var(--lg-accent)' }}
                    ></span>
                    {day}
                  </span>
                  <span className="text-[10.5px] lg-text-muted">
                    {items.length} {items.length === 1 ? 'class' : 'classes'}
                  </span>
                </div>
                <div className="space-y-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2 px-2.5 rounded-xl transition-colors border-b last:border-0"
                      style={{ borderColor: 'var(--lg-border-subtle)' }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg shrink-0"
                          style={{
                            background: 'var(--lg-accent-soft)',
                            color: 'var(--lg-accent-text)',
                            border: '1px solid var(--lg-accent-border)',
                          }}
                        >
                          {item.time}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold lg-text-primary truncate">{item.subject}</div>
                          <div className="text-[10.5px] lg-text-muted truncate">Room: {item.room}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(day, item.id)}
                          className="lg-btn lg-btn-glass p-1.5 text-xs lg-text-accent"
                          title="Edit subject"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteClass(day, item.id)}
                          className="lg-btn lg-btn-danger p-1.5 text-xs"
                          title="Delete subject"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
