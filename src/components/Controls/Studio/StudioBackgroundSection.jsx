import React, { useState } from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { DEFAULT_SETTINGS, GRADIENT_PRESETS, TINT_SWATCHES } from '../../../constants/config';
import { optimizeUploadedImage } from '../../../utils/styleEngine';
import {
  StudioAccordion,
  StudioColorPicker,
  StudioSegmented,
  StudioSlider,
  StudioToggle,
} from '../../UI/StudioControls';

const RADIAL_POSITIONS = [
  { label: 'Top', value: '50% 16%' },
  { label: 'Center', value: '50% 50%' },
  { label: 'Bottom', value: '50% 84%' },
  { label: 'Top Left', value: '20% 20%' },
  { label: 'Top Right', value: '80% 20%' },
];

const IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/*';

const FULL_COVER_FILE_INPUT_STYLE = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  cursor: 'pointer',
  zIndex: 2,
  fontSize: 0,
};

export default function StudioBackgroundSection() {
  const { appSettings, updateSettings, resetSetting, resetSection, showToast } = useSchedule();
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const bgMode = appSettings.bgMode || (appSettings.customBg ? 'photo' : 'theme');

  const processPhotoFile = async (file) => {
    if (!file) return;
    setIsProcessingPhoto(true);
    try {
      const optimizedDataUrl = await optimizeUploadedImage(file);
      updateSettings({
        customBg: optimizedDataUrl,
        bgMode: 'photo',
        bgOverlayEnabled: true,
      });
      showToast('Wallpaper photo loaded! Drag directly on the phone preview to pan.', 'success');
    } catch (err) {
      console.error('Photo upload error:', err);
      const msg =
        err?.code === 'UNSUPPORTED_HEIC'
          ? err.message
          : 'Unable to load image. Please try a JPG, PNG, or WEBP photo.';
      showToast(msg, 'danger');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    await processPhotoFile(file);
    try {
      input.value = '';
    } catch {
      // Ignore reset errors in older WebViews
    }
  };

  const handlePhotoDrop = async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) await processPhotoFile(file);
  };

  const handleRemovePhoto = () => {
    updateSettings({
      customBg: null,
      bgMode: 'theme',
    });
    showToast('Custom photo removed.', 'info');
  };

  const adjustScale = (delta) => {
    const next = Math.max(50, Math.min(250, (appSettings.customBgScale || 100) + delta));
    updateSettings({ customBgScale: next });
  };

  return (
    <div className="space-y-3">
      {/* Background Source Mode */}
      <StudioAccordion
        title="Background Source"
        subtitle="Switch between theme, solid, gradient, or photo without losing your upload"
        icon="fa-regular fa-image"
        defaultOpen={true}
        onReset={() => resetSection('background')}
      >
        <StudioSegmented
          size="xs"
          value={bgMode}
          onChange={(mode) => updateSettings({ bgMode: mode })}
          options={[
            { value: 'theme', label: 'Theme', icon: 'fa-solid fa-swatchbook' },
            { value: 'solid', label: 'Solid', icon: 'fa-solid fa-fill-drip' },
            { value: 'gradient', label: 'Gradient', icon: 'fa-solid fa-circle-half-stroke' },
            { value: 'photo', label: 'Photo', icon: 'fa-regular fa-image' },
          ]}
        />

        {/* SOLID COLOR MODE */}
        {bgMode === 'solid' && (
          <div className="space-y-3 pt-1">
            <StudioColorPicker
              label="Solid Background Color"
              value={appSettings.bgSolidColor || '#090d16'}
              onChange={(val) => updateSettings({ bgSolidColor: val })}
              onReset={() => resetSetting('bgSolidColor')}
              swatches={['#000000', '#090d16', '#111827', '#1e293b', '#e2e8f0', '#f8fafc']}
            />
          </div>
        )}

        {/* CUSTOM GRADIENT MODE */}
        {bgMode === 'gradient' && (
          <div className="space-y-3 pt-1">
            <div>
              <span className="text-[10.5px] lg-text-muted block mb-1.5">Quick Gradient Styles</span>
              <div className="grid grid-cols-3 gap-1.5">
                {GRADIENT_PRESETS.map((gp) => (
                  <button
                    key={gp.id}
                    type="button"
                    onClick={() =>
                      updateSettings({
                        bgGradientType: gp.type,
                        bgGradientAngle: gp.angle,
                        bgGradientColor1: gp.c1,
                        bgGradientColor2: gp.c2,
                        bgGradientColor3: gp.c3,
                        bgGradientUse3Stops: true,
                      })
                    }
                    className="h-9 rounded-xl border border-white/15 px-2 flex items-end pb-1 text-[9.5px] font-semibold text-white/95 transition-transform hover:scale-[1.02]"
                    style={{
                      background:
                        gp.type === 'radial'
                          ? `radial-gradient(circle at 50% 25%, ${gp.c1}, ${gp.c2}, ${gp.c3})`
                          : `linear-gradient(${gp.angle}deg, ${gp.c1}, ${gp.c2}, ${gp.c3})`,
                    }}
                  >
                    <span className="drop-shadow">{gp.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <StudioSegmented
              size="xs"
              value={appSettings.bgGradientType || 'linear'}
              onChange={(v) => updateSettings({ bgGradientType: v })}
              options={[
                { value: 'linear', label: 'Linear Gradient' },
                { value: 'radial', label: 'Radial Gradient' },
              ]}
            />

            {(appSettings.bgGradientType || 'linear') === 'linear' ? (
              <StudioSlider
                label="Gradient Angle"
                value={appSettings.bgGradientAngle ?? 150}
                defaultValue={DEFAULT_SETTINGS.bgGradientAngle}
                min={0}
                max={360}
                step={5}
                unit="°"
                onChange={(v) => updateSettings({ bgGradientAngle: v })}
                onReset={() => resetSetting('bgGradientAngle')}
              />
            ) : (
              <div className="space-y-1.5">
                <span className="text-[11px] lg-text-secondary">Radial Focal Point</span>
                <div className="flex flex-wrap gap-1.5">
                  {RADIAL_POSITIONS.map((pos) => (
                    <button
                      key={pos.value}
                      type="button"
                      onClick={() => updateSettings({ bgGradientRadialPos: pos.value })}
                      className={`lg-cat-pill text-[10.5px] py-1 px-2.5 ${
                        appSettings.bgGradientRadialPos === pos.value ? 'active' : ''
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <StudioColorPicker
                label="Stop 1 (Start)"
                value={appSettings.bgGradientColor1 || '#141f36'}
                onChange={(v) => updateSettings({ bgGradientColor1: v })}
              />
              <StudioColorPicker
                label="Stop 2 (Middle)"
                value={appSettings.bgGradientColor2 || '#0c1426'}
                onChange={(v) => updateSettings({ bgGradientColor2: v })}
              />
              <StudioToggle
                label="Use 3-Stop Depth Gradient"
                checked={appSettings.bgGradientUse3Stops !== false}
                onChange={(v) => updateSettings({ bgGradientUse3Stops: v })}
              />
              {appSettings.bgGradientUse3Stops !== false && (
                <StudioColorPicker
                  label="Stop 3 (End)"
                  value={appSettings.bgGradientColor3 || '#020617'}
                  onChange={(v) => updateSettings({ bgGradientColor3: v })}
                />
              )}
            </div>
          </div>
        )}

        {/* PHOTO MODE OR QUICK PHOTO UPLOAD */}
        {bgMode === 'photo' && (
          <div className="space-y-3 pt-1">
            {!appSettings.customBg ? (
              <div
                className={`dropzone-box relative overflow-hidden flex flex-col items-center justify-center group py-5 ${
                  isDragOver ? 'border-sky-400 bg-sky-500/10' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handlePhotoDrop}
              >
                <i
                  className={`fa-solid ${
                    isProcessingPhoto ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'
                  } text-2xl lg-text-accent mb-1.5 pointer-events-none`}
                ></i>
                <span className="text-xs font-semibold lg-text-primary pointer-events-none">
                  {isProcessingPhoto ? 'Optimizing Wallpaper Photo...' : 'Upload Wallpaper Photo'}
                </span>
                <span className="text-[10.5px] lg-text-muted mt-0.5 pointer-events-none">
                  JPG, PNG, WEBP &bull; Tap or drop photo here
                </span>
                <input
                  type="file"
                  id="customBgUpload"
                  accept={IMAGE_ACCEPT}
                  aria-label="Upload wallpaper photo"
                  style={FULL_COVER_FILE_INPUT_STYLE}
                  onClick={(e) => {
                    e.target.value = '';
                  }}
                  onChange={handlePhotoUpload}
                />
              </div>
            ) : (
              <div className="space-y-3.5">
                <div
                  className="flex items-center justify-between p-2.5 rounded-2xl border"
                  style={{ background: 'var(--lg-surface-subtle)', borderColor: 'var(--lg-border)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={appSettings.customBg}
                      alt="Wallpaper thumbnail"
                      className="w-11 h-11 rounded-xl object-cover border border-white/20 shadow"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold lg-text-primary flex items-center gap-1.5">
                        <span>Custom Photo Active</span>
                        <i className="fa-solid fa-circle-check text-emerald-400 text-[10px]"></i>
                      </div>
                      <div className="text-[10px] lg-text-muted">Drag preview to reposition freely</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="lg-btn lg-btn-glass relative overflow-hidden text-[11px] py-1.5 px-2.5 cursor-pointer">
                      <i className="fa-solid fa-arrows-rotate lg-text-accent pointer-events-none"></i>
                      <span className="pointer-events-none">
                        {isProcessingPhoto ? 'Loading...' : 'Replace'}
                      </span>
                      <input
                        type="file"
                        id="customBgUploadReplace"
                        accept={IMAGE_ACCEPT}
                        aria-label="Replace wallpaper photo"
                        style={FULL_COVER_FILE_INPUT_STYLE}
                        onClick={(e) => {
                          e.target.value = '';
                        }}
                        onChange={handlePhotoUpload}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="lg-btn lg-btn-danger text-[11px] py-1.5 px-2.5"
                      title="Remove custom photo"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>

                {/* Zoom & Quick Stepper */}
                <div className="space-y-1.5">
                  <StudioSlider
                    label="Image Zoom / Scale"
                    value={appSettings.customBgScale || 100}
                    defaultValue={DEFAULT_SETTINGS.customBgScale}
                    min={50}
                    max={250}
                    step={5}
                    unit="%"
                    onChange={(v) => updateSettings({ customBgScale: v })}
                    onReset={() => resetSetting('customBgScale')}
                  />
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateSettings({ customBgPosX: 50, customBgPosY: 0 })}
                        className="lg-btn lg-btn-glass text-[10px] py-1 px-2"
                      >
                        Top
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ customBgPosX: 50, customBgPosY: 50 })}
                        className="lg-btn lg-btn-glass text-[10px] py-1 px-2"
                      >
                        Center
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ customBgPosX: 50, customBgPosY: 100 })}
                        className="lg-btn lg-btn-glass text-[10px] py-1 px-2"
                      >
                        Bottom
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => adjustScale(-10)} className="lg-btn lg-btn-glass w-6 h-6 text-xs">
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ customBgScale: 100 })}
                        className="lg-btn lg-btn-glass px-2 h-6 text-[10px]"
                      >
                        100%
                      </button>
                      <button type="button" onClick={() => adjustScale(10)} className="lg-btn lg-btn-glass w-6 h-6 text-xs">
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <StudioSlider
                    label="Horizontal Pan (X)"
                    value={appSettings.customBgPosX ?? 50}
                    defaultValue={50}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => updateSettings({ customBgPosX: v })}
                    onReset={() => resetSetting('customBgPosX')}
                  />
                  <StudioSlider
                    label="Vertical Pan (Y)"
                    value={appSettings.customBgPosY ?? 50}
                    defaultValue={50}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => updateSettings({ customBgPosY: v })}
                    onReset={() => resetSetting('customBgPosY')}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {bgMode === 'theme' && (
          <div className="text-[11px] lg-text-muted flex items-center justify-between pt-1">
            <span>Using active theme canvas.</span>
            {appSettings.customBg && (
              <button
                type="button"
                onClick={() => updateSettings({ bgMode: 'photo' })}
                className="lg-text-accent font-semibold hover:underline"
              >
                Restore uploaded photo
              </button>
            )}
          </div>
        )}
      </StudioAccordion>

      {/* Image / Surface Tone & Optical Adjustments */}
      <StudioAccordion
        title="Optical & Tone Adjustments"
        subtitle="Brightness, contrast, saturation, opacity & depth blur"
        icon="fa-solid fa-sliders"
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StudioSlider
            label="Background Blur"
            value={appSettings.customBgBlur ?? 0}
            defaultValue={0}
            min={0}
            max={30}
            unit="px"
            onChange={(v) => updateSettings({ customBgBlur: v })}
            onReset={() => resetSetting('customBgBlur')}
          />
          <StudioSlider
            label="Background Opacity"
            value={appSettings.bgOpacity ?? 100}
            defaultValue={100}
            min={10}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ bgOpacity: v })}
            onReset={() => resetSetting('bgOpacity')}
          />
          <StudioSlider
            label="Brightness"
            value={appSettings.bgBrightness ?? 100}
            defaultValue={100}
            min={30}
            max={170}
            unit="%"
            onChange={(v) => updateSettings({ bgBrightness: v })}
            onReset={() => resetSetting('bgBrightness')}
          />
          <StudioSlider
            label="Contrast"
            value={appSettings.bgContrast ?? 100}
            defaultValue={100}
            min={50}
            max={170}
            unit="%"
            onChange={(v) => updateSettings({ bgContrast: v })}
            onReset={() => resetSetting('bgContrast')}
          />
        </div>
        <StudioSlider
          label="Saturation"
          value={appSettings.bgSaturation ?? 100}
          defaultValue={100}
          min={0}
          max={200}
          unit="%"
          onChange={(v) => updateSettings({ bgSaturation: v })}
          onReset={() => resetSetting('bgSaturation')}
        />
      </StudioAccordion>

      {/* Overlays, Vignette & Texture */}
      <StudioAccordion
        title="Overlay, Vignette & Grain"
        subtitle="Tint veil for text legibility, edge darkening & subtle texture"
        icon="fa-solid fa-layer-group"
        defaultOpen={false}
      >
        <StudioToggle
          label="Enable Color Overlay Veil"
          description="Adds a smooth translucent tint layer behind cards"
          checked={Boolean(appSettings.bgOverlayEnabled)}
          onChange={(v) => updateSettings({ bgOverlayEnabled: v })}
        />

        {appSettings.bgOverlayEnabled && (
          <div className="space-y-3 pt-1">
            <StudioSegmented
              size="xs"
              value={appSettings.bgOverlayMode || 'dark'}
              onChange={(mode) => {
                const updates = { bgOverlayMode: mode };
                if (mode === 'dark') updates.bgOverlayColor = '#020617';
                if (mode === 'light') updates.bgOverlayColor = '#f8fafc';
                updateSettings(updates);
              }}
              options={[
                { value: 'dark', label: 'Dark Veil' },
                { value: 'light', label: 'Light Veil' },
                { value: 'custom', label: 'Custom Color' },
              ]}
            />

            <StudioSlider
              label="Overlay Intensity"
              value={Math.round((appSettings.customBgOpacity ?? 0.65) * 100)}
              defaultValue={65}
              min={0}
              max={95}
              step={5}
              unit="%"
              onChange={(v) => updateSettings({ customBgOpacity: Number((v / 100).toFixed(2)) })}
              onReset={() => resetSetting('customBgOpacity')}
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] lg-text-secondary">Quick Tints</span>
              <div className="flex items-center gap-1.5">
                {TINT_SWATCHES.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() =>
                      updateSettings({
                        customBgTintColor: sw.id,
                        bgOverlayColor: sw.hex,
                        bgOverlayMode: sw.id === 'crystal' ? 'light' : 'custom',
                      })
                    }
                    className="w-6 h-6 rounded-full border border-white/25 transition-transform hover:scale-110"
                    style={{
                      background: sw.bg,
                      boxShadow:
                        appSettings.bgOverlayColor?.toLowerCase() === sw.hex.toLowerCase()
                          ? '0 0 0 2px var(--lg-accent)'
                          : 'none',
                    }}
                    title={sw.label}
                  />
                ))}
                <input
                  type="color"
                  value={appSettings.bgOverlayColor || '#020617'}
                  onChange={(e) =>
                    updateSettings({
                      bgOverlayColor: e.target.value,
                      bgOverlayMode: 'custom',
                    })
                  }
                  className="lg-color-input"
                  title="Custom overlay color"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <StudioSlider
            label="Background Vignette"
            value={appSettings.bgVignette ?? 0}
            defaultValue={0}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => updateSettings({ bgVignette: v })}
            onReset={() => resetSetting('bgVignette')}
          />
          <StudioSlider
            label="Fine Film Grain"
            value={appSettings.bgNoise ?? 0}
            defaultValue={0}
            min={0}
            max={40}
            unit="%"
            onChange={(v) => updateSettings({ bgNoise: v })}
            onReset={() => resetSetting('bgNoise')}
          />
        </div>
      </StudioAccordion>
    </div>
  );
}
