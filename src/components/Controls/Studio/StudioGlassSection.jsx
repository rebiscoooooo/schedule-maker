import React from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { CARD_STYLE_PRESETS, DEFAULT_SETTINGS } from '../../../constants/config';
import { StudioAccordion, StudioColorPicker, StudioSlider } from '../../UI/StudioControls';

export default function StudioGlassSection() {
  const { appSettings, updateSettings, resetSetting, resetSection } = useSchedule();

  const applyCardStylePreset = (preset) => {
    updateSettings({
      cardStyle: preset.id,
      cardGlow: 'default',
      ...preset.values,
    });
  };

  return (
    <div className="space-y-3">
      {/* Card Material Presets */}
      <StudioAccordion
        title="Liquid Glass Material Presets"
        subtitle="One-tap glass material finishes for your schedule cards"
        icon="fa-regular fa-gem"
        defaultOpen={true}
        onReset={() => resetSection('glass')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CARD_STYLE_PRESETS.map((preset) => {
            const isActive = appSettings.cardStyle === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyCardStylePreset(preset)}
                className="p-2.5 rounded-2xl text-left transition-all border"
                style={{
                  background: isActive ? 'var(--lg-accent-soft)' : 'var(--lg-surface-subtle)',
                  borderColor: isActive ? 'var(--lg-accent-border)' : 'var(--lg-border-subtle)',
                }}
              >
                <div className="text-[11.5px] font-semibold lg-text-primary truncate">
                  {preset.name}
                </div>
                <div className="text-[10px] lg-text-muted truncate mt-0.5">
                  {preset.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </StudioAccordion>

      {/* Surface Optics: Transparency, Blur, Brightness, Tint */}
      <StudioAccordion
        title="Glass Optics & Refraction"
        subtitle="Fine-tune translucency, backdrop blur, tint & brightness"
        icon="fa-solid fa-droplet"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StudioSlider
            label="Glass Opacity"
            value={appSettings.cardOpacity ?? 72}
            defaultValue={DEFAULT_SETTINGS.cardOpacity}
            min={5}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => updateSettings({ cardOpacity: v })}
            onReset={() => resetSetting('cardOpacity')}
          />
          <StudioSlider
            label="Backdrop Blur"
            value={appSettings.cardBlur ?? 24}
            defaultValue={DEFAULT_SETTINGS.cardBlur}
            min={0}
            max={44}
            step={1}
            unit="px"
            onChange={(v) => updateSettings({ cardBlur: v })}
            onReset={() => resetSetting('cardBlur')}
          />
          <StudioSlider
            label="Surface Brightness"
            value={appSettings.cardSurfaceBrightness ?? 100}
            defaultValue={DEFAULT_SETTINGS.cardSurfaceBrightness}
            min={70}
            max={140}
            step={2}
            unit="%"
            onChange={(v) => updateSettings({ cardSurfaceBrightness: v })}
            onReset={() => resetSetting('cardSurfaceBrightness')}
          />
          <StudioSlider
            label="Corner Radius"
            value={appSettings.cardRadius ?? 18}
            defaultValue={DEFAULT_SETTINGS.cardRadius}
            min={4}
            max={32}
            step={1}
            unit="px"
            onChange={(v) => updateSettings({ cardRadius: v })}
            onReset={() => resetSetting('cardRadius')}
          />
        </div>

        <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <StudioColorPicker
            label="Glass Tint Color"
            value={appSettings.cardTintColor || '#0e1526'}
            onChange={(v) => updateSettings({ cardTintColor: v })}
            onReset={() => resetSetting('cardTintColor')}
            swatches={['#0e1526', '#162544', '#1e293b', '#05070c', '#ffffff']}
          />
          {appSettings.cardStyle === 'soft-gradient' && (
            <StudioColorPicker
              label="Gradient Secondary Tint"
              value={appSettings.cardTintColor2 || '#1a2540'}
              onChange={(v) => updateSettings({ cardTintColor2: v })}
              onReset={() => resetSetting('cardTintColor2')}
            />
          )}
        </div>
      </StudioAccordion>

      {/* Borders, Specular Highlights, Glows & Shadow */}
      <StudioAccordion
        title="Borders, Specular Light & Depth"
        subtitle="Luminous rim, inner/outer glow & ambient drop shadow"
        icon="fa-solid fa-sun"
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StudioSlider
            label="Border Opacity"
            value={appSettings.cardBorderOpacity ?? 14}
            defaultValue={DEFAULT_SETTINGS.cardBorderOpacity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ cardBorderOpacity: v, cardGlow: 'default' })}
            onReset={() => resetSetting('cardBorderOpacity')}
          />
          <StudioSlider
            label="Border Thickness"
            value={appSettings.cardBorderThickness ?? 1}
            defaultValue={DEFAULT_SETTINGS.cardBorderThickness}
            min={0}
            max={3}
            step={0.5}
            unit="px"
            onChange={(v) => updateSettings({ cardBorderThickness: v })}
            onReset={() => resetSetting('cardBorderThickness')}
          />
          <StudioSlider
            label="Specular Highlight"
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
          <StudioSlider
            label="Outer Aura Glow"
            value={appSettings.cardOuterGlow ?? 0}
            defaultValue={DEFAULT_SETTINGS.cardOuterGlow}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ cardOuterGlow: v, cardGlow: 'default' })}
            onReset={() => resetSetting('cardOuterGlow')}
          />
          <StudioSlider
            label="Drop Shadow Depth"
            value={appSettings.cardShadowIntensity ?? 35}
            defaultValue={DEFAULT_SETTINGS.cardShadowIntensity}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ cardShadowIntensity: v })}
            onReset={() => resetSetting('cardShadowIntensity')}
          />
        </div>

        <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <StudioColorPicker
            label="Border Rim Color"
            value={appSettings.cardBorderColor || '#ffffff'}
            onChange={(v) => updateSettings({ cardBorderColor: v, cardGlow: 'default' })}
            onReset={() => resetSetting('cardBorderColor')}
            swatches={['#ffffff', '#bae6fd', '#c4b5fd', '#a7f3d0', '#fde68a']}
          />
          <StudioColorPicker
            label="Outer Glow Color"
            value={appSettings.cardOuterGlowColor || '#38bdf8'}
            onChange={(v) => updateSettings({ cardOuterGlowColor: v, cardGlow: 'default' })}
            onReset={() => resetSetting('cardOuterGlowColor')}
            swatches={['#38bdf8', '#818cf8', '#34d399', '#fb7185', '#f59e0b']}
          />
        </div>
      </StudioAccordion>
    </div>
  );
}
