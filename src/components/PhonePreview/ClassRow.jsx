import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';

export default function ClassRow({ day, item }) {
  const { startEditing, appSettings } = useSchedule();
  const isStacked = appSettings.cardLayout === 'stacked';
  const align = appSettings.cardTextAlign || 'left';

  if (isStacked) {
    return (
      <div
        className="class-row"
        title="Click to edit or remove"
        onClick={(e) => {
          e.stopPropagation();
          startEditing(day, item.id);
        }}
        style={{
          alignItems: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
        }}
      >
        <div className="class-subject">{item.subject}</div>
        <div className="class-row-meta">
          <div className="class-time">{item.time}</div>
          <div className="class-room">{item.room}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="class-row"
      title="Click to edit or remove"
      onClick={(e) => {
        e.stopPropagation();
        startEditing(day, item.id);
      }}
    >
      <div className="class-time">{item.time}</div>
      <div className="class-subject" style={{ textAlign: align }}>
        {item.subject}
      </div>
      <div className="class-room">{item.room}</div>
    </div>
  );
}
