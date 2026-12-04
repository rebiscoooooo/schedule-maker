import React, { useState } from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { StudioAccordion, StudioColorPicker, StudioSegmented, StudioSlider, StudioToggle } from '../../UI/StudioControls';

export default function StudioThemesSection() {
  const {
    appSettings,
    allThemes,
    customThemes,
    applyTheme,
    saveCustomTheme,
    duplicateTheme,
    deleteCustomTheme,
    restoreDefaultThemes,
    requestConfirm,
  } = useSchedule();

  const [filter, setFilter] = useState('all');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState(null);

  const [draft, setDraft] = useState({
    name: '',
    subtitle: 'Custom Liquid Glass',
    bgType: 'linear',
    bgAngle: 155,
    bgColor1: '#16284c',
    bgColor2: '#0b1326',
    bgColor3: '#04070f',
    cardTintColor: '#121d38',
    cardOpacity: 52,
    cardBlur: 28,
    cardBorderColor: '#ffffff',
    cardBorderOpacity: 24,
    cardSpecularIntensity: 42,
    cardRadius: 20,
    headerTextColor: '#ffffff',
    subjectColor: '#ffffff',
    dayTitleColor: '#93c5fd',
    isLightTheme: false,
  });

  const filteredThemes = allThemes.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'custom') return Boolean(t.isCustom);
    return t.category === filter;
  });

  const openBuilderFromCurrent = () => {
    setEditingThemeId(null);
    setDraft({
      name: '',
      subtitle: 'Custom Liquid Glass',
      bgType: appSettings.bgGradientType || 'linear',
      bgAngle: appSettings.bgGradientAngle ?? 155,
      bgColor1: appSettings.bgGradientColor1 || '#16284c',
      bgColor2: appSettings.bgGradientColor2 || '#0b1326',
      bgColor3: appSettings.bgGradientColor3 || '#04070f',
      cardTintColor: appSettings.cardTintColor || '#121d38',
      cardOpacity: appSettings.cardOpacity ?? 52,
      cardBlur: appSettings.cardBlur ?? 28,
      cardBorderColor: appSettings.cardBorderColor || '#ffffff',
      cardBorderOpacity: appSettings.cardBorderOpacity ?? 24,
      cardSpecularIntensity: appSettings.cardSpecularIntensity ?? 42,
      cardRadius: appSettings.cardRadius ?? 20,
      headerTextColor: appSettings.headerTextColor || '#ffffff',
      subjectColor: appSettings.subjectColor || '#ffffff',
      dayTitleColor: appSettings.dayTitleColor || '#93c5fd',
      isLightTheme: false,
    });
    setBuilderOpen(true);
  };

  const openBuilderForEdit = (theme) => {
    setEditingThemeId(theme.id);
    setDraft({
      name: theme.name || '',
      subtitle: theme.subtitle || 'Custom Glass',
      bgType: theme.preset?.bgGradientType || 'linear',
      bgAngle: theme.preset?.bgGradientAngle ?? 155,
      bgColor1: theme.preset?.bgGradientColor1 || '#16284c',
      bgColor2: theme.preset?.bgGradientColor2 || '#0b1326',
      bgColor3: theme.preset?.bgGradientColor3 || '#04070f',
      cardTintColor: theme.preset?.cardTintColor || '#121d38',
      cardOpacity: theme.preset?.cardOpacity ?? 52,
      cardBlur: theme.preset?.cardBlur ?? 28,
      cardBorderColor: theme.preset?.cardBorderColor || '#ffffff',
      cardBorderOpacity: theme.preset?.cardBorderOpacity ?? 24,
      cardSpecularIntensity: theme.preset?.cardSpecularIntensity ?? 42,
      cardRadius: theme.preset?.cardRadius ?? 20,
      headerTextColor: theme.preset?.headerTextColor || '#ffffff',
      subjectColor: theme.preset?.subjectColor || '#ffffff',
      dayTitleColor: theme.preset?.dayTitleColor || '#93c5fd',
      isLightTheme: Boolean(theme.isLightTheme),
    });
    setBuilderOpen(true);
  };

  const computeDraftBg = () => {
    if (draft.bgType === 'radial') {
      return `radial-gradient(circle at 50% 22%, ${draft.bgColor1} 0%, ${draft.bgColor2} 52%, ${draft.bgColor3} 100%)`;
    }
    return `linear-gradient(${draft.bgAngle}deg, ${draft.bgColor1} 0%, ${draft.bgColor2} 52%, ${draft.bgColor3} 100%)`;
  };

  const handleSaveTheme = (e) => {
    e.preventDefault();
    const bgCss = computeDraftBg();
    saveCustomTheme({
      id: editingThemeId || undefined,
      name: draft.name || `Liquid Theme ${customThemes.length + 1}`,
      subtitle: draft.subtitle || 'Custom Liquid Glass',
      bgCss,
      isLightTheme: draft.isLightTheme,
      preset: {
        cardStyle: 'liquid-glass',
        cardTintColor: draft.cardTintColor,
        cardOpacity: draft.cardOpacity,
        cardBlur: draft.cardBlur,
        cardBorderColor: draft.cardBorderColor,
        cardBorderOpacity: draft.cardBorderOpacity,
        cardSpecularIntensity: draft.cardSpecularIntensity,
        cardRadius: draft.cardRadius,
        headerTextColor: draft.headerTextColor,
        semesterTextColor: draft.headerTextColor,
        subjectColor: draft.subjectColor,
        dayTitleColor: draft.dayTitleColor,
        timeColor: draft.isLightTheme ? '#1e293b' : '#e2e8f0',
        timeBadgeBg: draft.isLightTheme ? '#e2e8f0' : '#040914',
        timeBadgeOpacity: draft.isLightTheme ? 75 : 62,
        roomColor: draft.isLightTheme ? '#475569' : '#94a3b8',
        bgGradientType: draft.bgType,
        bgGradientAngle: draft.bgAngle,
        bgGradientColor1: draft.bgColor1,
        bgGradientColor2: draft.bgColor2,
        bgGradientColor3: draft.bgColor3,
      },
    });
    setBuilderOpen(false);
    setEditingThemeId(null);
  };

  return (
    <div className="space-y-3.5">
      <StudioAccordion
        title="Wallpaper Themes"
        subtitle="Apple Liquid Glass, Spatial, Classic & Custom themes"
        icon="fa-solid fa-swatchbook"
        badge={`${allThemes.length} themes`}
        defaultOpen={true}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StudioSegmented
            size="xs"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All (${allThemes.length})` },
              { value: 'apple', label: 'Liquid Glass' },
              { value: 'classic', label: 'Classic (14)' },
              { value: 'custom', label: `Custom (${customThemes.length})` },
            ]}
          />

          <button
            type="button"
            onClick={openBuilderFromCurrent}
            className="lg-btn lg-btn-primary py-1.5 px-3 text-[11px]"
          >
            <i className="fa-solid fa-plus"></i>
            <span>New Theme</span>
          </button>
        </div>

        {/* Themes Grid */}
        {filteredThemes.length === 0 ? (
          <div className="py-6 text-center rounded-2xl border border-dashed" style={{ borderColor: 'var(--lg-border)' }}>
            <p className="text-xs lg-text-muted mb-2.5">No custom themes saved yet.</p>
            <button
              type="button"
              onClick={openBuilderFromCurrent}
              className="lg-btn lg-btn-glass py-1.5 px-3 text-[11px]"
            >
              <i className="fa-solid fa-wand-magic-sparkles"></i> Create Your First Theme
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[290px] overflow-y-auto pr-0.5">
            {filteredThemes.map((theme) => {
              const isActive = appSettings.theme === theme.id && appSettings.bgMode !== 'solid' && appSettings.bgMode !== 'gradient';
              return (
                <div
                  key={theme.id}
                  onClick={() => applyTheme(theme)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      applyTheme(theme);
                    }
                  }}
                  className="group relative p-3 rounded-2xl border text-left transition-all cursor-pointer overflow-hidden"
                  style={{
                    ...theme.style,
                    borderColor: isActive ? '#38bdf8' : 'rgba(255,255,255,0.16)',
                    boxShadow: isActive
                      ? '0 0 0 2px rgba(56, 189, 248, 0.75), 0 8px 20px rgba(0,0,0,0.28)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.22)',
                  }}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <div className={`text-[11.5px] font-bold truncate ${theme.titleClass || 'text-white'}`}>
                        {theme.icon && <i className={`${theme.icon} mr-1`}></i>}
                        {theme.name}
                      </div>
                      <div
                        className="text-[9.5px] truncate mt-0.5"
                        style={{ color: theme.isLightTheme ? 'rgba(15,23,42,0.72)' : 'rgba(226,232,240,0.72)' }}
                      >
                        {theme.subtitle}
                      </div>
                    </div>

                    {isActive && (
                      <span className="w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center text-[8px] shrink-0 shadow">
                        <i className="fa-solid fa-check"></i>
                      </span>
                    )}
                  </div>

                  {/* Quick Hover Actions (Duplicate / Edit / Delete) */}
                  <div
                    className="flex items-center gap-1 mt-2.5 opacity-80 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => duplicateTheme(theme)}
                      className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-black/35 text-white/90 hover:bg-black/55 backdrop-blur-sm"
                      title="Duplicate to Custom Themes"
                    >
                      <i className="fa-regular fa-clone"></i>
                    </button>
                    {theme.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => openBuilderForEdit(theme)}
                          className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-black/35 text-sky-300 hover:bg-black/55 backdrop-blur-sm"
                          title="Edit Custom Theme"
                        >
                          <i className="fa-solid fa-pen"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Custom Theme?',
                              message: `Remove "${theme.name}" from your saved themes?`,
                              confirmLabel: 'Delete',
                              onConfirm: () => deleteCustomTheme(theme.id),
                            })
                          }
                          className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-black/35 text-rose-300 hover:bg-rose-500/40 backdrop-blur-sm"
                          title="Delete Custom Theme"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {customThemes.length > 0 && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() =>
                requestConfirm({
                  title: 'Restore Default Themes?',
                  message: 'This removes all saved custom themes and restores the default Obsidian theme.',
                  confirmLabel: 'Restore Defaults',
                  onConfirm: restoreDefaultThemes,
                })
              }
              className="text-[11px] lg-text-muted hover:text-rose-400 transition-colors flex items-center gap-1.5"
            >
              <i className="fa-solid fa-arrow-rotate-left text-[10px]"></i>
              Restore Default Themes
            </button>
          </div>
        )}
      </StudioAccordion>

      {/* Custom Theme Builder Drawer / Card */}
      {builderOpen && (
        <div
          className="lg-surface-subtle p-4 rounded-2xl space-y-3.5 border"
          style={{ borderColor: 'var(--lg-accent-border)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-sparkles lg-text-accent text-xs"></i>
              <span className="text-xs font-bold lg-text-primary">
                {editingThemeId ? 'Edit Custom Theme' : 'Custom Theme Builder'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setBuilderOpen(false);
                setEditingThemeId(null);
              }}
              className="text-xs lg-text-muted hover:lg-text-primary px-1.5"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <form onSubmit={handleSaveTheme} className="space-y-3">
            {/* Live Swatch Preview */}
            <div
              className="h-16 rounded-2xl p-3 flex items-end justify-between border border-white/15"
              style={{ background: computeDraftBg() }}
            >
              <div>
                <div
                  className="text-xs font-bold"
                  style={{ color: draft.headerTextColor }}
                >
                  {draft.name || 'Untitled Theme'}
                </div>
                <div
                  className="text-[10px] opacity-80"
                  style={{ color: draft.dayTitleColor }}
                >
                  {draft.subtitle || 'Custom Liquid Glass'}
                </div>
              </div>
              <div
                className="px-2.5 py-1 rounded-lg text-[9.5px] font-semibold border"
                style={{
                  background: draft.cardTintColor,
                  opacity: Math.max(0.45, draft.cardOpacity / 100),
                  color: draft.subjectColor,
                  borderColor: draft.cardBorderColor,
                }}
              >
                Glass Card
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10.5px] lg-text-muted block mb-1">Theme Name</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g. Midnight Glass"
                  className="lg-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-[10.5px] lg-text-muted block mb-1">Subtitle</label>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  placeholder="e.g. Frosted Indigo"
                  className="lg-input text-xs"
                />
              </div>
            </div>

            <StudioSegmented
              size="xs"
              value={draft.bgType}
              onChange={(val) => setDraft({ ...draft, bgType: val })}
              options={[
                { value: 'linear', label: 'Linear Gradient' },
                { value: 'radial', label: 'Radial Gradient' },
              ]}
            />

            {draft.bgType === 'linear' && (
              <StudioSlider
                label="Gradient Angle"
                value={draft.bgAngle}
                min={0}
                max={360}
                step={5}
                unit="°"
                onChange={(v) => setDraft({ ...draft, bgAngle: v })}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <StudioColorPicker
                label="BG Color 1"
                value={draft.bgColor1}
                onChange={(v) => setDraft({ ...draft, bgColor1: v })}
              />
              <StudioColorPicker
                label="BG Color 2"
                value={draft.bgColor2}
                onChange={(v) => setDraft({ ...draft, bgColor2: v })}
              />
              <StudioColorPicker
                label="BG Color 3"
                value={draft.bgColor3}
                onChange={(v) => setDraft({ ...draft, bgColor3: v })}
              />
              <StudioColorPicker
                label="Card Tint"
                value={draft.cardTintColor}
                onChange={(v) => setDraft({ ...draft, cardTintColor: v })}
              />
              <StudioColorPicker
                label="Header Text"
                value={draft.headerTextColor}
                onChange={(v) => setDraft({ ...draft, headerTextColor: v })}
              />
              <StudioColorPicker
                label="Day Accent"
                value={draft.dayTitleColor}
                onChange={(v) => setDraft({ ...draft, dayTitleColor: v })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <StudioSlider
                label="Glass Opacity"
                value={draft.cardOpacity}
                min={10}
                max={95}
                unit="%"
                onChange={(v) => setDraft({ ...draft, cardOpacity: v })}
              />
              <StudioSlider
                label="Glass Blur"
                value={draft.cardBlur}
                min={0}
                max={40}
                unit="px"
                onChange={(v) => setDraft({ ...draft, cardBlur: v })}
              />
            </div>

            <StudioToggle
              label="Light Surface Theme"
              description="Uses dark legible text on bright glass backgrounds"
              checked={draft.isLightTheme}
              onChange={(v) =>
                setDraft({
                  ...draft,
                  isLightTheme: v,
                  headerTextColor: v ? '#0f172a' : '#ffffff',
                  subjectColor: v ? '#0f172a' : '#ffffff',
                })
              }
            />

            <div className="flex items-center gap-2 pt-1">
              <button type="submit" className="lg-btn lg-btn-primary flex-1 py-2.5 text-xs">
                <i className="fa-solid fa-floppy-disk"></i>
                <span>{editingThemeId ? 'Update Theme' : 'Save & Apply Theme'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBuilderOpen(false);
                  setEditingThemeId(null);
                }}
                className="lg-btn lg-btn-glass py-2.5 px-4 text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
