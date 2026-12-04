import React from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { DAYS_OF_WEEK, DEFAULT_SETTINGS } from '../../../constants/config';
import {
  StudioAccordion,
  StudioColorPicker,
  StudioSegmented,
  StudioSlider,
} from '../../UI/StudioControls';

export default function StudioCardsSection() {
  const { appSettings, updateSettings, resetSetting, resetSection } = useSchedule();

  const updateDayColor = (day, hex) => {
    updateSettings((prev) => ({
      dayCardColors: {
        ...(prev.dayCardColors || {}),
        [day]: hex,
      },
    }));
  };

  const clearDayColor = (day) => {
    updateSettings((prev) => {
      const next = { ...(prev.dayCardColors || {}) };
      delete next[day];
      return { dayCardColors: next };
    });
  };

  return (
    <div className="space-y-3">
      {/* Card Layout & Geometry */}
      <StudioAccordion
        title="Card Layout & Proportions"
        subtitle="Padding, card gap, row arrangement & text alignment"
        icon="fa-solid fa-table-cells-large"
        defaultOpen={true}
        onReset={() => resetSection('cards')}
      >
        <div className="space-y-2.5">
          <div>
            <span className="text-[11px] lg-text-secondary block mb-1.5">Row Card Layout</span>
            <StudioSegmented
              size="xs"
              value={appSettings.cardLayout || 'classic'}
              onChange={(v) => updateSettings({ cardLayout: v })}
              options={[
                { value: 'classic', label: 'Classic' },
                { value: 'compact', label: 'Compact' },
                { value: 'stacked', label: 'Stacked' },
                { value: 'minimal', label: 'Minimal' },
              ]}
            />
          </div>

          <div>
            <span className="text-[11px] lg-text-secondary block mb-1.5">Text Alignment</span>
            <StudioSegmented
              size="xs"
              value={appSettings.cardTextAlign || 'left'}
              onChange={(v) => updateSettings({ cardTextAlign: v })}
              options={[
                { value: 'left', label: 'Left', icon: 'fa-solid fa-align-left' },
                { value: 'center', label: 'Center', icon: 'fa-solid fa-align-center' },
                { value: 'right', label: 'Right', icon: 'fa-solid fa-align-right' },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <StudioSlider
            label="Horizontal Pad"
            value={appSettings.cardPaddingX ?? 14}
            defaultValue={DEFAULT_SETTINGS.cardPaddingX}
            min={8}
            max={24}
            unit="px"
            onChange={(v) => updateSettings({ cardPaddingX: v })}
            onReset={() => resetSetting('cardPaddingX')}
          />
          <StudioSlider
            label="Vertical Pad"
            value={appSettings.cardPaddingY ?? 10}
            defaultValue={DEFAULT_SETTINGS.cardPaddingY}
            min={4}
            max={20}
            unit="px"
            onChange={(v) => updateSettings({ cardPaddingY: v })}
            onReset={() => resetSetting('cardPaddingY')}
          />
          <StudioSlider
            label="Card Spacing"
            value={appSettings.cardSpacing ?? 8}
            defaultValue={DEFAULT_SETTINGS.cardSpacing}
            min={2}
            max={22}
            unit="px"
            onChange={(v) => updateSettings({ cardSpacing: v })}
            onReset={() => resetSetting('cardSpacing')}
          />
        </div>
      </StudioAccordion>

      {/* Card Colors & Font Sizes */}
      <StudioAccordion
        title="Schedule Text Colors & Sizes"
        subtitle="Independent control over Day, Subject, Time pill & Room"
        icon="fa-solid fa-palette"
        defaultOpen={true}
      >
        <div className="space-y-2">
          <StudioColorPicker
            label="Day Title Color"
            value={appSettings.dayTitleColor || '#7d8fa6'}
            onChange={(v) => updateSettings({ dayTitleColor: v })}
            onReset={() => resetSetting('dayTitleColor')}
            swatches={['#7d8fa6', '#93c5fd', '#a7f3d0', '#f9a8d4', '#1e293b']}
          />
          <StudioColorPicker
            label="Subject Text Color"
            value={appSettings.subjectColor || '#ffffff'}
            onChange={(v) => updateSettings({ subjectColor: v })}
            onReset={() => resetSetting('subjectColor')}
            swatches={['#ffffff', '#f8fafc', '#e2e8f0', '#0f172a']}
          />
          <StudioColorPicker
            label="Time Text Color"
            value={appSettings.timeColor || '#cbd5e1'}
            onChange={(v) => updateSettings({ timeColor: v })}
            onReset={() => resetSetting('timeColor')}
            swatches={['#cbd5e1', '#bae6fd', '#a7f3d0', '#fde68a', '#1e293b']}
          />
          <StudioColorPicker
            label="Time Pill Background"
            value={appSettings.timeBadgeBg || '#040914'}
            onChange={(v) => updateSettings({ timeBadgeBg: v })}
            onReset={() => resetSetting('timeBadgeBg')}
            swatches={['#040914', '#0f172a', '#ffffff', '#dbeafe']}
          />
          <StudioSlider
            label="Time Pill Opacity"
            value={appSettings.timeBadgeOpacity ?? 65}
            defaultValue={DEFAULT_SETTINGS.timeBadgeOpacity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ timeBadgeOpacity: v })}
            onReset={() => resetSetting('timeBadgeOpacity')}
          />
          <StudioColorPicker
            label="Room Text Color"
            value={appSettings.roomColor || '#64748b'}
            onChange={(v) => updateSettings({ roomColor: v })}
            onReset={() => resetSetting('roomColor')}
            swatches={['#64748b', '#94a3b8', '#cbd5e1', '#475569']}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <StudioSlider
            label="Subject Size"
            value={appSettings.subjectFontSize ?? 10}
            defaultValue={DEFAULT_SETTINGS.subjectFontSize}
            min={7.5}
            max={15}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ subjectFontSize: v })}
            onReset={() => resetSetting('subjectFontSize')}
          />
          <StudioSlider
            label="Time Size"
            value={appSettings.timeFontSize ?? 9}
            defaultValue={DEFAULT_SETTINGS.timeFontSize}
            min={7}
            max={13}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ timeFontSize: v })}
            onReset={() => resetSetting('timeFontSize')}
          />
          <StudioSlider
            label="Room Size"
            value={appSettings.roomFontSize ?? 9}
            defaultValue={DEFAULT_SETTINGS.roomFontSize}
            min={7}
            max={13}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ roomFontSize: v })}
            onReset={() => resetSetting('roomFontSize')}
          />
        </div>
      </StudioAccordion>

      {/* Individual Per-Day Card Colors */}
      <StudioAccordion
        title="Individual Day Card Colors"
        subtitle="Give specific days a unique translucent glass tint"
        icon="fa-regular fa-calendar"
        defaultOpen={false}
        onReset={() => resetSetting('dayCardColors')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DAYS_OF_WEEK.map((day) => {
            const customHex = appSettings.dayCardColors?.[day];
            return (
              <div
                key={day}
                className="flex items-center justify-between px-3 py-2 rounded-xl border"
                style={{
                  background: 'var(--lg-surface-subtle)',
                  borderColor: customHex ? 'var(--lg-accent-border)' : 'var(--lg-border-subtle)',
                }}
              >
                <span className="text-[11px] font-semibold lg-text-primary">
                  {day.charAt(0) + day.slice(1).toLowerCase()}
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={customHex || appSettings.cardTintColor || '#0e1526'}
                    onChange={(e) => updateDayColor(day, e.target.value)}
                    className="lg-color-input"
                    style={{ width: 22, height: 22 }}
                  />
                  {customHex && (
                    <button
                      type="button"
                      onClick={() => clearDayColor(day)}
                      className="text-[10px] lg-text-muted hover:text-rose-400 px-1"
                      title={`Reset ${day} color`}
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </StudioAccordion>
    </div>
  );
}
