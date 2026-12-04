import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { CLOCK_SAFE_TOP } from '../../constants/config';
import { computeTextShadow, getFormattedCurrentDate, hexToRgba } from '../../utils/styleEngine';

export default function WallpaperHeader() {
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

  const classSize = appSettings.headerClassSize ?? 30;
  const schedSize = appSettings.headerScheduleSize ?? 84;
  const semSize = appSettings.headerSemesterSize ?? 7.5;
  const semSpacing = appSettings.semesterLetterSpacing ?? 6;

  // Fixed proportional classic lockup offsets so "CLASS" stays nested inside the cursive "S"
  // and "2ND SEMESTER ..." sits tightly and symmetrically centered just beneath the bottom loop.
  const nestedMarginLeft = isClassicScript && align === 'center' ? Math.round(schedSize * 0.476) : 0;
  const nestedMarginBottom = isClassicScript ? -Math.round(schedSize * 0.345) : 2;
  const semesterMarginTop = isClassicScript ? -Math.round(schedSize * 0.05) : 6;

  return (
    <div
      className="schedule-header"
      style={{
        paddingTop: `${Math.max(CLOCK_SAFE_TOP, appSettings.headerTopOffset ?? 190)}px`,
        marginBottom: `${appSettings.headerGap ?? 14}px`,
        alignItems,
        textAlign: align,
      }}
    >

      {appSettings.showHeaderClass !== false && (
        <div
          className="header-class"
          style={{
            fontFamily: appSettings.headerClassFont || "'Cinzel', serif",
            fontSize: `${classSize}px`,
            fontWeight: appSettings.headerFontWeight ?? 900,
            letterSpacing: `${appSettings.headerLetterSpacing ?? 12}px`,
            color: headerColor,
            textShadow: shadowSoft,
            marginLeft: `${nestedMarginLeft}px`,
            marginBottom: `${nestedMarginBottom}px`,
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
            fontSize: `${schedSize}px`,
            fontWeight: isClassicScript ? 500 : Math.min(800, appSettings.headerFontWeight ?? 700),
            color: headerColor,
            textShadow: shadowStrong,
            justifyContent: alignItems,
            lineHeight: isClassicScript ? 1.02 : 1.08,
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
            fontSize: `${semSize}px`,
            letterSpacing: `${semSpacing}px`,
            color: semesterColor,
            textShadow: shadowSoft,
            marginTop: `${semesterMarginTop}px`,
            marginLeft: '0px',
            paddingLeft: align === 'center' ? `${semSpacing}px` : '0px',
          }}
        >
          {appSettings.headerSemester || '2ND SEMESTER AY. 2026-2027'}
        </div>
      )}

      {/* Optional Date / Day Label Capsule */}
      {appSettings.showDateLabel && (
        <div
          data-backdrop-blur="12"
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
          data-backdrop-blur="10"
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
