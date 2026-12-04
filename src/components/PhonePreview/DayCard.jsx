import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { computeDayCardStyles, hexToRgba } from '../../utils/styleEngine';
import ClassRow from './ClassRow';

export default function DayCard({ day, items }) {
  const { appSettings } = useSchedule();

  if (!items || items.length === 0) return null;

  const isAutoCompact = items.length >= 6 || appSettings.scheduleLayout === 'compact-stack';
  const layoutClass = `card-layout-${appSettings.cardLayout || 'classic'}`;
  const glowClass =
    appSettings.cardGlow && appSettings.cardGlow !== 'default' ? `glow-${appSettings.cardGlow}` : '';

  const { cardStyle, specularStyle } = computeDayCardStyles(appSettings, day);
  const borderAccent = hexToRgba(appSettings.cardBorderColor || '#ffffff', 0.1, [255, 255, 255]);

  return (
    <div
      id={`card-${day}`}
      className={`day-card ${isAutoCompact ? 'compact-mode' : ''} ${layoutClass} ${glowClass}`}
      style={{ display: 'block', ...cardStyle }}
    >
      {/* Liquid Glass Specular Refraction Sheen */}
      {specularStyle && <div className="day-card-specular" style={specularStyle} />}

      <div
        className="day-title"
        style={{
          color: appSettings.dayTitleColor || '#7d8fa6',
          borderBottomColor: borderAccent,
          justifyContent:
            appSettings.cardTextAlign === 'center' && !appSettings.showDayBadgeCount
              ? 'center'
              : appSettings.cardTextAlign === 'right' && !appSettings.showDayBadgeCount
              ? 'flex-end'
              : 'space-between',
        }}
      >
        <span>{day}</span>
        {appSettings.showDayBadgeCount && (
          <span
            style={{
              fontSize: '8px',
              fontWeight: 600,
              letterSpacing: '0.5px',
              opacity: 0.78,
              textTransform: 'none',
            }}
          >
            {items.length} {items.length === 1 ? 'class' : 'classes'}
          </span>
        )}
      </div>
      <div id={`list-${day}`}>
        {items.map((item) => (
          <ClassRow key={item.id} day={day} item={item} />
        ))}
      </div>
    </div>
  );
}
