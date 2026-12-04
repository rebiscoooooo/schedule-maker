import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { computeTextShadow, getFormattedCurrentDate, hexToRgba } from '../../utils/styleEngine';

export default function WallpaperHeader({ onHeaderDragStart, isDraggingHeader }) {
  const { appSettings } = useSchedule();

  if (appSettings.showHeader === false) return null;

  const align = appSettings.headerTextAlign || 'center';
  const alignItems = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
  const isClassicScript =
    (appSettings.headerScheduleFont || '').includes('Great Vibes') ||
    (appSettings.headerScheduleFont || '').includes('Alex Brush');

  const headerColor = appSettings.headerTextColor || '#ffffff';
  const semesterColor = appSettings.semesterTextColor || headerColor;
  const shadowSoft = computeTextShadow(appSettings.textShadowIntensity ?? 50, false);
  const shadowStrong = computeTextShadow(appSettings.textShadowIntensity ?? 50, true);
  const dateLabel = (appSettings.dateLabelText || '').trim() || getFormattedCurrentDate();

  return (
    <div
      className={`schedule-header interactive-draggable ${isDraggingHeader ? 'is-element-dragging' : ''}`}
      onMouseDown={onHeaderDragStart}
      onTouchStart={onHeaderDragStart}
      style={{
        paddingTop: `${appSettings.headerTopOffset ?? 190}px`,
        marginBottom: `${appSettings.headerGap ?? 14}px`,
        alignItems,
        textAlign: align,
        transform: `translateX(${appSettings.headerOffsetX ?? 0}px)`,
      }}
    >
      {/* Preview-only drag badge (automatically stripped on export via data-export-ignore) */}
      <div className="header-drag-pill" data-export-ignore="true">
        <i className="fa-solid fa-arrows-up-down-left-right mr-1"></i>
        Drag Header
      </div>

      {appSettings.showHeaderClass !== false && (
        <div
          className="header-class"
          style={{
            fontFamily: appSettings.headerClassFont || "'Cinzel', serif",
            fontSize: `${appSettings.headerClassSize ?? 30}px`,
            fontWeight: appSettings.headerFontWeight ?? 900,
            letterSpacing: `${appSettings.headerLetterSpacing ?? 12}px`,
            color: headerColor,
            textShadow: shadowSoft,
            marginLeft: isClassicScript && align === 'center' ? '40px' : '0px',
            marginBottom: isClassicScript ? '-28px' : '2px',
          }}
        >
          {appSettings.headerClass || 'CLASS'}
        </div>
      )}

      {appSettings.showHeaderSchedule !== false && (
        <div
          className="header-schedule"
          style={{
            fontFamily: appSettings.headerScheduleFont || "'Great Vibes', cursive",
            fontSize: `${appSettings.headerScheduleSize ?? 84}px`,
            fontWeight: isClassicScript ? 500 : Math.min(800, appSettings.headerFontWeight ?? 700),
            color: headerColor,
            textShadow: shadowStrong,
            justifyContent: alignItems,
          }}
        >
          {appSettings.headerSchedule || 'Schedule'}
        </div>
      )}

      {appSettings.showHeaderSemester !== false && (
        <div
          className="header-semester"
          style={{
            fontFamily: appSettings.headerSemesterFont || "'Montserrat', sans-serif",
            fontSize: `${appSettings.headerSemesterSize ?? 7}px`,
            letterSpacing: `${appSettings.semesterLetterSpacing ?? 6}px`,
            color: semesterColor,
            textShadow: shadowSoft,
            marginTop: isClassicScript ? '0px' : '6px',
            marginLeft: align === 'center' ? `${appSettings.semesterLetterSpacing ?? 6}px` : '0px',
          }}
        >
          {appSettings.headerSemester || '2ND SEMESTER AY. 2026-2027'}
        </div>
      )}

      {/* Optional Date / Day Label Capsule */}
      {appSettings.showDateLabel && (
        <div
          style={{
            marginTop: '4px',
            padding: '3px 10px',
            borderRadius: '999px',
            fontSize: '8.5px',
            fontWeight: 600,
            letterSpacing: '0.8px',
            color: headerColor,
            background: hexToRgba(appSettings.cardTintColor || '#0e1526', 0.45),
            border: `1px solid ${hexToRgba(appSettings.cardBorderColor || '#ffffff', 0.22, [255, 255, 255])}`,
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          {dateLabel}
        </div>
      )}

      {/* Decorative Elements attached to Header */}
      {appSettings.decorativeElement === 'subtle-divider' && (
        <div
          style={{
            width: '120px',
            height: '1px',
            marginTop: '6px',
            background: `linear-gradient(90deg, transparent 0%, ${hexToRgba(headerColor, 0.55, [255, 255, 255])} 50%, transparent 100%)`,
          }}
        />
      )}

      {appSettings.decorativeElement === 'glass-pill-tag' && (
        <div
          style={{
            marginTop: '5px',
            padding: '2.5px 10px',
            borderRadius: '999px',
            fontSize: '7.5px',
            fontWeight: 700,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: headerColor,
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          {appSettings.decorativeLabel || 'ACADEMIC SCHEDULE'}
        </div>
      )}
    </div>
  );
}
