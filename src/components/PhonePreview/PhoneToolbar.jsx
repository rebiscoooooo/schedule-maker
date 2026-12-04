import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';

const SCALES = [75, 85, 100];

export default function PhoneToolbar() {
  const { appSettings, updateSettings } = useSchedule();

  return (
    <div className="w-full max-w-[380px] space-y-2 mb-2.5">
      {/* Liquid Glass Preview Controls Pill */}
      <div
        className="flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-2xl border backdrop-blur-xl"
        style={{
          background: 'var(--lg-surface-solid)',
          borderColor: 'var(--lg-border)',
          boxShadow: 'var(--lg-shadow-sm), inset 0 1px 0 var(--lg-specular-top)',
        }}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <i className="fa-solid fa-mobile-screen lg-text-accent text-xs"></i>
          <span className="text-[10.5px] sm:text-[11px] font-semibold lg-text-secondary hidden min-[355px]:inline">
            1080×2412
          </span>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          {/* Quick Clock Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ showClockOverlay: !appSettings.showClockOverlay }, { skipHistory: true })}
            className="px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all border"
            style={{
              background: appSettings.showClockOverlay ? 'var(--lg-accent-soft)' : 'transparent',
              borderColor: appSettings.showClockOverlay ? 'var(--lg-accent-border)' : 'transparent',
              color: appSettings.showClockOverlay ? 'var(--lg-accent-text)' : 'var(--lg-text-muted)',
            }}
            title="Toggle Lock Screen Clock overlay"
          >
            <i className="fa-regular fa-clock"></i>
          </button>

          {/* Quick Safe Zones Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ showSafeZoneGuides: !appSettings.showSafeZoneGuides }, { skipHistory: true })}
            className="px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all border"
            style={{
              background: appSettings.showSafeZoneGuides ? 'var(--lg-accent-soft)' : 'transparent',
              borderColor: appSettings.showSafeZoneGuides ? 'var(--lg-accent-border)' : 'transparent',
              color: appSettings.showSafeZoneGuides ? 'var(--lg-accent-text)' : 'var(--lg-text-muted)',
            }}
            title="Toggle Safe Zone Guides"
          >
            <i className="fa-solid fa-border-none"></i>
          </button>

          <span className="w-px h-3.5 mx-0.5" style={{ background: 'var(--lg-border)' }} />

          {/* Preview Scale Buttons */}
          {SCALES.map((scale) => {
            const isSelected = (appSettings.previewScale || 100) === scale;
            return (
              <button
                key={scale}
                type="button"
                onClick={() => updateSettings({ previewScale: scale }, { skipHistory: true })}
                className="px-2 py-0.5 rounded-lg text-[10.5px] font-semibold transition-all border"
                style={{
                  background: isSelected ? 'var(--lg-accent-soft)' : 'transparent',
                  borderColor: isSelected ? 'var(--lg-accent-border)' : 'transparent',
                  color: isSelected ? 'var(--lg-accent-text)' : 'var(--lg-text-muted)',
                }}
              >
                {scale}%
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Direct-Manipulation Hint */}
      <div className="flex items-center justify-center gap-2 text-[10.5px] lg-text-muted px-2">
        <i className="fa-solid fa-hand-pointer lg-text-accent text-[10px]"></i>
        <span>Click class to edit &bull; Drag photo or custom notes to reposition</span>
      </div>
    </div>
  );
}
