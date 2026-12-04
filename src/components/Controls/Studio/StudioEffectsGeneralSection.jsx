import React, { useState } from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import {
  CLOCK_STYLES,
  DECORATIVE_OPTIONS,
  DEFAULT_SETTINGS,
  DYNAMIC_ISLAND_STYLES,
  GLOW_OPTIONS,
} from '../../../constants/config';
import {
  StudioAccordion,
  StudioColorPicker,
  StudioSegmented,
  StudioSlider,
  StudioToggle,
} from '../../UI/StudioControls';

export function StudioEffectsSection() {
  const { appSettings, updateSettings, resetSetting, resetSection } = useSchedule();

  return (
    <div className="space-y-3">
      <StudioAccordion
        title="Decorative Elements & Accents"
        subtitle="Minimalist Apple-inspired glass accents and border glows"
        icon="fa-solid fa-sparkles"
        defaultOpen={true}
        onReset={() => resetSection('effects')}
      >
        <div className="space-y-2">
          <span className="text-[11px] lg-text-secondary block">Decorative Wallpaper Element</span>
          <div className="flex flex-wrap gap-1.5">
            {DECORATIVE_OPTIONS.map((opt) => {
              const active = (appSettings.decorativeElement || 'none') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ decorativeElement: opt.id })}
                  className={`lg-cat-pill text-[11px] py-1.5 px-3 ${active ? 'active' : ''}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {appSettings.decorativeElement === 'glass-pill-tag' && (
            <div className="pt-1">
              <label className="text-[10.5px] lg-text-muted block mb-1">Glass Pill Caption</label>
              <input
                type="text"
                value={appSettings.decorativeLabel || ''}
                onChange={(e) => updateSettings({ decorativeLabel: e.target.value })}
                placeholder="ACADEMIC SCHEDULE"
                className="lg-input text-xs uppercase"
              />
            </div>
          )}
        </div>

        <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <span className="text-[11px] lg-text-secondary block">Quick Card Edge Glow Accent</span>
          <div className="flex flex-wrap gap-1.5">
            {GLOW_OPTIONS.map((opt) => {
              const isSelected = (appSettings.cardGlow || 'default') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ cardGlow: opt.id })}
                  className={`lg-cat-pill text-[10.5px] py-1 px-2.5 ${isSelected ? 'active' : ''}`}
                >
                  {opt.accent && (
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{ background: opt.accent }}
                    />
                  )}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </StudioAccordion>

      <StudioAccordion
        title="Atmospheric Texture & Optics"
        subtitle="Vignette depth, subtle grain & glass highlight sheen"
        icon="fa-solid fa-wand-sparkles"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StudioSlider
            label="Vignette Intensity"
            value={appSettings.bgVignette ?? 0}
            defaultValue={0}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ bgVignette: v })}
            onReset={() => resetSetting('bgVignette')}
          />
          <StudioSlider
            label="Subtle Grain Texture"
            value={appSettings.bgNoise ?? 0}
            defaultValue={0}
            min={0}
            max={40}
            unit="%"
            onChange={(v) => updateSettings({ bgNoise: v })}
            onReset={() => resetSetting('bgNoise')}
          />
          <StudioSlider
            label="Specular Reflection"
            value={appSettings.cardSpecularIntensity ?? 26}
            defaultValue={DEFAULT_SETTINGS.cardSpecularIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ cardSpecularIntensity: v })}
            onReset={() => resetSetting('cardSpecularIntensity')}
          />
          <StudioSlider
            label="Inner Glass Glow"
            value={appSettings.cardInnerGlow ?? 12}
            defaultValue={DEFAULT_SETTINGS.cardInnerGlow}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ cardInnerGlow: v })}
            onReset={() => resetSetting('cardInnerGlow')}
          />
        </div>
      </StudioAccordion>
    </div>
  );
}

export function StudioGeneralSection() {
  const {
    appSettings,
    userPresets,
    updateSettings,
    resetSetting,
    resetAllSettings,
    saveUserPreset,
    loadUserPreset,
    deleteUserPreset,
    requestConfirm,
  } = useSchedule();

  const [presetName, setPresetName] = useState('');

  const handleSavePreset = (e) => {
    e.preventDefault();
    saveUserPreset(presetName);
    setPresetName('');
  };

  return (
    <div className="space-y-3">
      {/* Lock Screen Preview Simulation (Clock, Dynamic Island, Safe Zones) */}
      <StudioAccordion
        title="iOS Lock Screen Preview"
        subtitle="Simulate clock typography, Dynamic Island & safe zones (excluded on export)"
        icon="fa-solid fa-mobile-screen-button"
        defaultOpen={true}
      >
        <StudioToggle
          label="Preview Lock Screen Clock"
          description="Verify spacing below the iOS clock before exporting"
          checked={Boolean(appSettings.showClockOverlay)}
          onChange={(v) => updateSettings({ showClockOverlay: v })}
        />

        {appSettings.showClockOverlay && (
          <div className="space-y-3 pl-2 border-l-2" style={{ borderColor: 'var(--lg-accent-border)' }}>
            <div>
              <span className="text-[11px] lg-text-secondary block mb-1.5">Clock Style</span>
              <StudioSegmented
                size="xs"
                value={appSettings.clockStyle || 'ios-bold'}
                onChange={(v) => updateSettings({ clockStyle: v })}
                options={CLOCK_STYLES.map((c) => ({ value: c.id, label: c.label }))}
              />
            </div>

            <StudioColorPicker
              label="Clock Color"
              value={appSettings.clockColor || '#ffffff'}
              onChange={(v) => updateSettings({ clockColor: v })}
              onReset={() => resetSetting('clockColor')}
              swatches={['#ffffff', '#e0f2fe', '#fef3c7', '#0f172a']}
            />

            <StudioSlider
              label="Clock Opacity"
              value={appSettings.clockOpacity ?? 95}
              defaultValue={95}
              min={30}
              max={100}
              unit="%"
              onChange={(v) => updateSettings({ clockOpacity: v })}
              onReset={() => resetSetting('clockOpacity')}
            />
          </div>
        )}

        <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <span className="text-[11px] lg-text-secondary block">Dynamic Island Appearance (Preview)</span>
          <StudioSegmented
            size="xs"
            value={appSettings.dynamicIslandStyle || 'standard'}
            onChange={(v) => updateSettings({ dynamicIslandStyle: v })}
            options={DYNAMIC_ISLAND_STYLES.map((d) => ({ value: d.id, label: d.label }))}
          />
        </div>

        <StudioToggle
          label="Show Lock Screen Safe Zone Guides"
          description="Displays top clock and bottom home-indicator safe margins"
          checked={Boolean(appSettings.showSafeZoneGuides)}
          onChange={(v) => updateSettings({ showSafeZoneGuides: v })}
        />
      </StudioAccordion>

      {/* Saved Studio Customization Presets */}
      <StudioAccordion
        title="Saved Studio Presets"
        subtitle="Snapshot and recall your complete wallpaper studio configuration"
        icon="fa-solid fa-bookmark"
        badge={userPresets.length > 0 ? String(userPresets.length) : undefined}
        defaultOpen={true}
      >
        <form onSubmit={handleSavePreset} className="flex items-center gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name (e.g. Finals Dark Glass)"
            className="lg-input text-xs flex-1"
          />
          <button type="submit" className="lg-btn lg-btn-primary py-2 px-3.5 text-xs shrink-0">
            <i className="fa-solid fa-floppy-disk"></i>
            <span>Save</span>
          </button>
        </form>

        {userPresets.length === 0 ? (
          <p className="text-[11px] lg-text-muted text-center py-2">
            Save your favorite studio setups to switch looks in a single tap.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
            {userPresets.map((preset) => (
              <div
                key={preset.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl border"
                style={{ background: 'var(--lg-surface-subtle)', borderColor: 'var(--lg-border-subtle)' }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold lg-text-primary truncate">{preset.name}</div>
                  <div className="text-[10px] lg-text-muted">
                    Theme: {preset.settings?.theme || 'obsidian'} &bull; Blur: {preset.settings?.cardBlur ?? 24}px
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => loadUserPreset(preset)}
                    className="lg-btn lg-btn-glass py-1 px-2.5 text-[11px]"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Preset?',
                        message: `Remove saved preset "${preset.name}"?`,
                        confirmLabel: 'Delete',
                        onConfirm: () => deleteUserPreset(preset.id),
                      })
                    }
                    className="lg-btn lg-btn-danger py-1 px-2 text-[11px]"
                    title="Delete preset"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioAccordion>

      {/* Reset Studio */}
      <div
        className="p-3.5 rounded-2xl border flex items-center justify-between gap-3"
        style={{ background: 'var(--lg-surface-subtle)', borderColor: 'var(--lg-border-subtle)' }}
      >
        <div>
          <div className="text-xs font-semibold lg-text-primary">Reset All Customization</div>
          <div className="text-[10.5px] lg-text-muted">
            Restores wallpaper appearance to factory defaults (keeps your classes)
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            requestConfirm({
              title: 'Reset All Studio Settings?',
              message: 'This will reset background, glass, typography, cards, and layout settings back to defaults. Your classes will remain safe.',
              confirmLabel: 'Reset Studio',
              onConfirm: resetAllSettings,
            })
          }
          className="lg-btn lg-btn-danger py-2 px-3.5 text-xs shrink-0"
        >
          <i className="fa-solid fa-rotate-left"></i>
          <span>Reset All</span>
        </button>
      </div>
    </div>
  );
}
