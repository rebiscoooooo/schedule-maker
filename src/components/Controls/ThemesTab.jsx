import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import StudioThemesSection from './Studio/StudioThemesSection';
import StudioBackgroundSection from './Studio/StudioBackgroundSection';
import StudioGlassSection from './Studio/StudioGlassSection';
import StudioCardsSection from './Studio/StudioCardsSection';
import StudioTypographySection from './Studio/StudioTypographySection';
import StudioLayoutSection from './Studio/StudioLayoutSection';
import { StudioEffectsSection, StudioGeneralSection } from './Studio/StudioEffectsGeneralSection';

const STUDIO_CATEGORIES = [
  { id: 'themes', label: 'Themes', icon: 'fa-solid fa-swatchbook' },
  { id: 'background', label: 'Background', icon: 'fa-regular fa-image' },
  { id: 'glass', label: 'Liquid Glass', icon: 'fa-regular fa-gem' },
  { id: 'cards', label: 'Cards', icon: 'fa-solid fa-table-cells-large' },
  { id: 'typography', label: 'Typography', icon: 'fa-solid fa-font' },
  { id: 'layout', label: 'Layout', icon: 'fa-solid fa-arrows-up-down-left-right' },
  { id: 'effects', label: 'Effects', icon: 'fa-solid fa-sparkles' },
  { id: 'general', label: 'General', icon: 'fa-solid fa-sliders' },
];

export default function ThemesTab() {
  const {
    studioCategory,
    setStudioCategory,
    canUndo,
    canRedo,
    undo,
    redo,
    resetAllSettings,
    requestConfirm,
  } = useSchedule();

  return (
    <div id="tab-themes" className="tab-content-panel space-y-4">
      {/* Studio Action Header: Undo / Redo / Quick Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold tracking-tight lg-text-primary flex items-center gap-2">
            <i className="fa-solid fa-wand-magic-sparkles lg-text-accent"></i>
            <span>Wallpaper Studio</span>
          </h2>
          <p className="text-[11px] lg-text-muted">
            Customize every detail with instant live preview
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            className="lg-btn lg-btn-glass py-1.5 px-2.5 text-[11px]"
            title="Undo (Ctrl+Z)"
          >
            <i className="fa-solid fa-rotate-left"></i>
            <span className="hidden sm:inline">Undo</span>
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            className="lg-btn lg-btn-glass py-1.5 px-2.5 text-[11px]"
            title="Redo (Ctrl+Y)"
          >
            <i className="fa-solid fa-rotate-right"></i>
            <span className="hidden sm:inline">Redo</span>
          </button>
          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Reset All Studio Settings?',
                message: 'Restore all wallpaper styling to default values? Your classes will not be affected.',
                confirmLabel: 'Reset Studio',
                onConfirm: resetAllSettings,
              })
            }
            className="lg-btn lg-btn-glass py-1.5 px-2.5 text-[11px]"
            title="Reset all customization settings"
          >
            <i className="fa-solid fa-arrow-rotate-left lg-text-muted"></i>
          </button>
        </div>
      </div>

      {/* 8-Category Studio Navigation Pills (all visible without clipping) */}
      <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
        {STUDIO_CATEGORIES.map((cat) => {
          const isActive = studioCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setStudioCategory(cat.id)}
              className={`lg-cat-pill ${isActive ? 'active' : ''}`}
            >
              <i className={`${cat.icon} text-[11px]`}></i>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Studio Category Panel */}
      <div className="pt-0.5">
        {studioCategory === 'themes' && <StudioThemesSection />}
        {studioCategory === 'background' && <StudioBackgroundSection />}
        {studioCategory === 'glass' && <StudioGlassSection />}
        {studioCategory === 'cards' && <StudioCardsSection />}
        {studioCategory === 'typography' && <StudioTypographySection />}
        {studioCategory === 'layout' && <StudioLayoutSection />}
        {studioCategory === 'effects' && <StudioEffectsSection />}
        {studioCategory === 'general' && <StudioGeneralSection />}
      </div>
    </div>
  );
}
