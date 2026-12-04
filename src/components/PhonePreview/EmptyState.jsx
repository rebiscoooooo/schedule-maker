import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { computeDayCardStyles } from '../../utils/styleEngine';

export default function EmptyState() {
  const { appSettings, loadSampleSchedule } = useSchedule();
  const { cardStyle, specularStyle } = computeDayCardStyles(appSettings);

  return (
    <div
      id="phone-empty-state"
      className="day-card text-center"
      style={{
        ...cardStyle,
        display: 'block',
        padding: '22px 16px',
      }}
    >
      {specularStyle && <div className="day-card-specular" style={specularStyle} />}
      <i className="fa-regular fa-calendar-plus text-sky-400 text-2xl mb-2 block"></i>
      <div
        className="text-[11px] font-bold tracking-wide"
        style={{ color: appSettings.subjectColor || '#ffffff' }}
      >
        No Classes Added Yet
      </div>
      <div
        className="text-[9px] mt-1 leading-relaxed"
        style={{ color: appSettings.roomColor || '#94a3b8' }}
      >
        Add your classes manually, use Smart Import, or try a sample schedule.
      </div>
      <button
        type="button"
        data-export-ignore="true"
        onClick={(e) => {
          e.stopPropagation();
          loadSampleSchedule();
        }}
        className="mt-3 px-3 py-1 rounded-full text-[9.5px] font-semibold text-white cursor-pointer"
        style={{
          background: 'rgba(10, 132, 255, 0.85)',
          border: '1px solid rgba(255,255,255,0.25)',
        }}
      >
        Load Sample Schedule
      </button>
    </div>
  );
}
