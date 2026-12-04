import React from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { DEFAULT_SETTINGS, FONT_OPTIONS, TYPOGRAPHY_PRESETS } from '../../../constants/config';
import {
  StudioAccordion,
  StudioColorPicker,
  StudioSegmented,
  StudioSlider,
} from '../../UI/StudioControls';

export default function StudioTypographySection() {
  const { appSettings, updateSettings, resetSetting, resetSection } = useSchedule();

  const applyTypoPreset = (preset) => {
    updateSettings({
      typographyPreset: preset.id,
      ...preset.values,
    });
  };

  return (
    <div className="space-y-3">
      {/* Curated Apple Font Combinations */}
      <StudioAccordion
        title="Curated Font Pairings"
        subtitle="Balanced Apple-inspired editorial & geometric font combinations"
        icon="fa-solid fa-font"
        defaultOpen={true}
        onReset={() => resetSection('typography')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {TYPOGRAPHY_PRESETS.map((preset) => {
            const isActive = appSettings.typographyPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyTypoPreset(preset)}
                className="p-2.5 rounded-2xl text-left border transition-all"
                style={{
                  background: isActive ? 'var(--lg-accent-soft)' : 'var(--lg-surface-subtle)',
                  borderColor: isActive ? 'var(--lg-accent-border)' : 'var(--lg-border-subtle)',
                }}
              >
                <div className="text-[11px] font-semibold lg-text-primary">{preset.name}</div>
                <div
                  className="text-[12px] lg-text-secondary truncate mt-1"
                  style={{ fontFamily: preset.values.headerScheduleFont }}
                >
                  Schedule
                </div>
              </button>
            );
          })}
        </div>
      </StudioAccordion>

      {/* Header Typography */}
      <StudioAccordion
        title="Header Typography"
        subtitle="Title, Script, Subtitle font families, weight, alignment & color"
        icon="fa-solid fa-heading"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="text-[10.5px] lg-text-muted block mb-1">Main Title Font</label>
            <select
              value={appSettings.headerClassFont}
              onChange={(e) => updateSettings({ headerClassFont: e.target.value, typographyPreset: 'custom' })}
              className="lg-input text-xs py-2"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10.5px] lg-text-muted block mb-1">Script / Primary Font</label>
            <select
              value={appSettings.headerScheduleFont}
              onChange={(e) => updateSettings({ headerScheduleFont: e.target.value, typographyPreset: 'custom' })}
              className="lg-input text-xs py-2"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10.5px] lg-text-muted block mb-1">Semester Font</label>
            <select
              value={appSettings.headerSemesterFont}
              onChange={(e) => updateSettings({ headerSemesterFont: e.target.value, typographyPreset: 'custom' })}
              className="lg-input text-xs py-2"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <StudioSlider
            label="Title Size"
            value={appSettings.headerClassSize ?? 30}
            defaultValue={DEFAULT_SETTINGS.headerClassSize}
            min={14}
            max={48}
            unit="px"
            onChange={(v) => updateSettings({ headerClassSize: v })}
            onReset={() => resetSetting('headerClassSize')}
          />
          <StudioSlider
            label="Script Size"
            value={appSettings.headerScheduleSize ?? 84}
            defaultValue={DEFAULT_SETTINGS.headerScheduleSize}
            min={34}
            max={110}
            unit="px"
            onChange={(v) => updateSettings({ headerScheduleSize: v })}
            onReset={() => resetSetting('headerScheduleSize')}
          />
          <StudioSlider
            label="Semester Size"
            value={appSettings.headerSemesterSize ?? 7}
            defaultValue={DEFAULT_SETTINGS.headerSemesterSize}
            min={6}
            max={14}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ headerSemesterSize: v })}
            onReset={() => resetSetting('headerSemesterSize')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <StudioSlider
            label="Title Letter Spacing"
            value={appSettings.headerLetterSpacing ?? 12}
            defaultValue={DEFAULT_SETTINGS.headerLetterSpacing}
            min={0}
            max={20}
            unit="px"
            onChange={(v) => updateSettings({ headerLetterSpacing: v })}
            onReset={() => resetSetting('headerLetterSpacing')}
          />
          <StudioSlider
            label="Semester Spacing"
            value={appSettings.semesterLetterSpacing ?? 6}
            defaultValue={DEFAULT_SETTINGS.semesterLetterSpacing}
            min={0}
            max={14}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ semesterLetterSpacing: v })}
            onReset={() => resetSetting('semesterLetterSpacing')}
          />
          <StudioSlider
            label="Header Weight"
            value={appSettings.headerFontWeight ?? 900}
            defaultValue={DEFAULT_SETTINGS.headerFontWeight}
            min={300}
            max={900}
            step={100}
            onChange={(v) => updateSettings({ headerFontWeight: v })}
            onReset={() => resetSetting('headerFontWeight')}
          />
          <StudioSlider
            label="Text Shadow Depth"
            value={appSettings.textShadowIntensity ?? 50}
            defaultValue={DEFAULT_SETTINGS.textShadowIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ textShadowIntensity: v })}
            onReset={() => resetSetting('textShadowIntensity')}
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <StudioSegmented
            size="xs"
            value={appSettings.headerTextAlign || 'center'}
            onChange={(v) => updateSettings({ headerTextAlign: v })}
            options={[
              { value: 'left', label: 'Left Align', icon: 'fa-solid fa-align-left' },
              { value: 'center', label: 'Center Align', icon: 'fa-solid fa-align-center' },
              { value: 'right', label: 'Right Align', icon: 'fa-solid fa-align-right' },
            ]}
          />

          <StudioColorPicker
            label="Header Color"
            value={appSettings.headerTextColor || '#ffffff'}
            onChange={(v) => updateSettings({ headerTextColor: v })}
            onReset={() => resetSetting('headerTextColor')}
            swatches={['#ffffff', '#e0f2fe', '#fef3c7', '#fbcfe8', '#0f172a']}
          />
          <StudioColorPicker
            label="Semester Color"
            value={appSettings.semesterTextColor || '#ffffff'}
            onChange={(v) => updateSettings({ semesterTextColor: v })}
            onReset={() => resetSetting('semesterTextColor')}
            swatches={['#ffffff', '#cbd5e1', '#bae6fd', '#334155']}
          />
        </div>
      </StudioAccordion>

      {/* Subject & Time Typography */}
      <StudioAccordion
        title="Subject & Time Typography"
        subtitle="Font families, weights & letter spacing inside schedule cards"
        icon="fa-solid fa-text-height"
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[10.5px] lg-text-muted block mb-1">Subject Font</label>
            <select
              value={appSettings.subjectFont}
              onChange={(e) => updateSettings({ subjectFont: e.target.value, typographyPreset: 'custom' })}
              className="lg-input text-xs py-2"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10.5px] lg-text-muted block mb-1">Time Badge Font</label>
            <select
              value={appSettings.timeFont}
              onChange={(e) => updateSettings({ timeFont: e.target.value, typographyPreset: 'custom' })}
              className="lg-input text-xs py-2"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <StudioSlider
            label="Subject Weight"
            value={appSettings.subjectFontWeight ?? 700}
            defaultValue={DEFAULT_SETTINGS.subjectFontWeight}
            min={400}
            max={800}
            step={100}
            onChange={(v) => updateSettings({ subjectFontWeight: v })}
            onReset={() => resetSetting('subjectFontWeight')}
          />
          <StudioSlider
            label="Time Weight"
            value={appSettings.timeFontWeight ?? 600}
            defaultValue={DEFAULT_SETTINGS.timeFontWeight}
            min={400}
            max={800}
            step={100}
            onChange={(v) => updateSettings({ timeFontWeight: v })}
            onReset={() => resetSetting('timeFontWeight')}
          />
          <StudioSlider
            label="Subject Tracking"
            value={appSettings.subjectLetterSpacing ?? 0.3}
            defaultValue={DEFAULT_SETTINGS.subjectLetterSpacing}
            min={0}
            max={3}
            step={0.1}
            unit="px"
            onChange={(v) => updateSettings({ subjectLetterSpacing: v })}
            onReset={() => resetSetting('subjectLetterSpacing')}
          />
        </div>
      </StudioAccordion>
    </div>
  );
}
