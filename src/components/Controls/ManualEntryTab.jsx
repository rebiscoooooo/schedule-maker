import React, { useState, useEffect } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { DAYS_OF_WEEK } from '../../constants/config';

const TIME_PRESETS = ['7:30 - 9:00', '10:00 - 12:00', '1:00 - 3:00', '3:00 - 5:00', 'TBA'];

export default function ManualEntryTab() {
  const {
    editingClass,
    addClass,
    updateClass,
    cancelEditing,
    showToast,
    totalSubjectCount,
    loadSampleSchedule,
  } = useSchedule();

  const [day, setDay] = useState('MONDAY');
  const [time, setTime] = useState('');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');

  useEffect(() => {
    if (editingClass) {
      setDay(editingClass.day || 'MONDAY');
      setTime(editingClass.time || '');
      setSubject(editingClass.subject || '');
      setRoom(editingClass.room || '');
    } else {
      setDay('MONDAY');
      setTime('');
      setSubject('');
      setRoom('');
    }
  }, [editingClass]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTime = time.trim() || 'TBA';
    const cleanSubject = subject.trim().toUpperCase() || 'SUBJECT';
    const cleanRoom = room.trim().toUpperCase() || 'TBA';

    if (editingClass) {
      updateClass(editingClass.day, editingClass.id, day, cleanTime, cleanSubject, cleanRoom);
    } else {
      const ok = addClass(day, cleanTime, cleanSubject, cleanRoom);
      if (ok) {
        showToast('Subject added to schedule!', 'success');
        setTime('');
        setSubject('');
        setRoom('');
      }
    }
  };

  return (
    <div id="tab-manual" className="tab-content-panel space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold lg-text-primary flex items-center gap-2" id="formHeader">
            {editingClass ? (
              <span className="lg-text-accent flex items-center gap-2">
                <i className="fa-solid fa-pen"></i> Editing Subject
              </span>
            ) : (
              <>
                <i className="fa-regular fa-square-plus lg-text-accent"></i>
                <span>Add Class Schedule</span>
              </>
            )}
          </h2>
          <p className="text-[11px] lg-text-muted mt-0.5">
            {editingClass
              ? 'Modify details below or click any other class in the preview'
              : 'Enter a class below — click any class inside the phone preview to edit'}
          </p>
        </div>

        {editingClass ? (
          <button
            type="button"
            onClick={cancelEditing}
            className="lg-btn lg-btn-danger py-1.5 px-3 text-[11px]"
          >
            <i className="fa-solid fa-xmark"></i> Cancel
          </button>
        ) : (
          totalSubjectCount === 0 && (
            <button
              type="button"
              onClick={loadSampleSchedule}
              className="lg-btn lg-btn-glass py-1.5 px-3 text-[11px]"
              title="Populate a sample schedule to preview themes immediately"
            >
              <i className="fa-solid fa-sparkles lg-text-accent"></i>
              <span>Try Sample</span>
            </button>
          )
        )}
      </div>

      <form id="scheduleForm" onSubmit={handleSubmit} className="space-y-4">
        {/* Interactive Day Pills */}
        <div>
          <label htmlFor="dayInput" className="block text-[11.5px] font-semibold lg-text-secondary mb-2">
            Target Day
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {DAYS_OF_WEEK.map((d) => {
              const isSelected = day === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-semibold transition-all border ${
                    isSelected ? 'text-white' : 'lg-text-secondary hover:lg-text-primary'
                  }`}
                  style={{
                    background: isSelected
                      ? 'linear-gradient(180deg, #1f93ff 0%, #007aff 100%)'
                      : 'var(--lg-surface-subtle)',
                    borderColor: isSelected ? 'rgba(255,255,255,0.28)' : 'var(--lg-border-subtle)',
                    boxShadow: isSelected ? '0 4px 12px -2px rgba(0, 122, 255, 0.45)' : 'none',
                  }}
                >
                  {d.slice(0, 3)}
                </button>
              );
            })}
          </div>
          {/* Hidden accessible select kept for compatibility */}
          <select
            id="dayInput"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="sr-only"
            aria-label="Target Day"
          >
            {DAYS_OF_WEEK.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Time & Room */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="timeInput" className="block text-[11.5px] font-semibold lg-text-secondary mb-1.5">
              Time Range
            </label>
            <input
              type="text"
              id="timeInput"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="lg-input font-mono"
              placeholder="e.g. 11:30 - 1:00 or 7:30AM"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {TIME_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTime(preset)}
                  className="text-[10px] px-2 py-0.5 rounded-lg font-medium lg-text-secondary hover:lg-text-primary transition-colors border"
                  style={{
                    background: 'var(--lg-surface-subtle)',
                    borderColor: 'var(--lg-border-subtle)',
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="roomInput" className="block text-[11.5px] font-semibold lg-text-secondary mb-1.5">
              Room / Laboratory
            </label>
            <input
              type="text"
              id="roomInput"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="lg-input uppercase"
              placeholder="e.g. IT LAB 1 or LEC 203"
            />
          </div>
        </div>

        {/* Subject Code */}
        <div>
          <label htmlFor="subjectInput" className="block text-[11.5px] font-semibold lg-text-secondary mb-1.5">
            Subject Name / Code
          </label>
          <input
            type="text"
            id="subjectInput"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="lg-input uppercase font-semibold"
            placeholder="e.g. INTECH 3100 WEB SYSTEMS"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="submitBtn"
          className="lg-btn lg-btn-primary w-full py-3.5 text-[13px] tracking-tight"
        >
          {editingClass ? (
            <>
              <i className="fa-solid fa-check"></i>
              <span>Save Changes</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-plus"></i>
              <span>Add to Schedule</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
