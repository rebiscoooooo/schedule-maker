import React, { useState } from 'react';
import { useSchedule } from '../../../context/ScheduleContext';
import { DEFAULT_SETTINGS, FONT_OPTIONS } from '../../../constants/config';
import {
  StudioAccordion,
  StudioColorPicker,
  StudioSegmented,
  StudioSlider,
  StudioToggle,
} from '../../UI/StudioControls';

export default function StudioLayoutSection() {
  const {
    appSettings,
    updateSettings,
    resetSetting,
    resetSection,
    addCustomElement,
    updateCustomElement,
    deleteCustomElement,
  } = useSchedule();

  const [newElText, setNewElText] = useState('');

  const handleAddElement = (e) => {
    e.preventDefault();
    addCustomElement(newElText || 'Stay Focused');
    setNewElText('');
  };

  return (
    <div className="space-y-3">
      {/* Header Elements & Texts */}
      <StudioAccordion
        title="Lock Screen Header & Title"
        subtitle="Toggle visibility, edit text, or drag header directly in preview"
        icon="fa-solid fa-wand-magic-sparkles"
        defaultOpen={true}
        onReset={() => resetSection('layout')}
      >
        <StudioToggle
          label="Show Schedule Header"
          description="Display the title block above your schedule cards"
          checked={appSettings.showHeader !== false}
          onChange={(v) => updateSettings({ showHeader: v })}
        />

        {appSettings.showHeader !== false && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-1.5 text-[11px] lg-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={appSettings.showHeaderClass !== false}
                  onChange={(e) => updateSettings({ showHeaderClass: e.target.checked })}
                  className="accent-sky-500 rounded"
                />
                Main Title
              </label>
              <label className="flex items-center gap-1.5 text-[11px] lg-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={appSettings.showHeaderSchedule !== false}
                  onChange={(e) => updateSettings({ showHeaderSchedule: e.target.checked })}
                  className="accent-sky-500 rounded"
                />
                Script Word
              </label>
              <label className="flex items-center gap-1.5 text-[11px] lg-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={appSettings.showHeaderSemester !== false}
                  onChange={(e) => updateSettings({ showHeaderSemester: e.target.checked })}
                  className="accent-sky-500 rounded"
                />
                Semester
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <span className="text-[10px] lg-text-muted block mb-1">Main Title</span>
                <input
                  type="text"
                  id="customClassText"
                  value={appSettings.headerClass ?? 'CLASS'}
                  onChange={(e) => updateSettings({ headerClass: e.target.value.toUpperCase() })}
                  className="lg-input text-xs uppercase"
                />
              </div>
              <div>
                <span className="text-[10px] lg-text-muted block mb-1">Script Title</span>
                <input
                  type="text"
                  id="customScheduleText"
                  value={appSettings.headerSchedule ?? 'Schedule'}
                  onChange={(e) => updateSettings({ headerSchedule: e.target.value })}
                  className="lg-input text-xs"
                />
              </div>
              <div>
                <span className="text-[10px] lg-text-muted block mb-1">Semester Subtitle</span>
                <input
                  type="text"
                  id="customSemesterText"
                  value={appSettings.headerSemester ?? '2ND SEMESTER AY. 2026-2027'}
                  onChange={(e) => updateSettings({ headerSemester: e.target.value.toUpperCase() })}
                  className="lg-input text-xs uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <StudioSlider
                label="Header Top Pos"
                value={appSettings.headerTopOffset ?? 190}
                defaultValue={DEFAULT_SETTINGS.headerTopOffset}
                min={36}
                max={280}
                step={2}
                unit="px"
                onChange={(v) => updateSettings({ headerTopOffset: v })}
                onReset={() => resetSetting('headerTopOffset')}
              />
              <StudioSlider
                label="Header Shift X"
                value={appSettings.headerOffsetX ?? 0}
                defaultValue={0}
                min={-80}
                max={80}
                step={2}
                unit="px"
                onChange={(v) => updateSettings({ headerOffsetX: v })}
                onReset={() => resetSetting('headerOffsetX')}
              />
              <StudioSlider
                label="Header Spacing"
                value={appSettings.headerGap ?? 14}
                defaultValue={DEFAULT_SETTINGS.headerGap}
                min={0}
                max={44}
                step={2}
                unit="px"
                onChange={(v) => updateSettings({ headerGap: v })}
                onReset={() => resetSetting('headerGap')}
              />
            </div>
          </div>
        )}
      </StudioAccordion>

      {/* Schedule Cards Placement & Arrangement */}
      <StudioAccordion
        title="Schedule Position & Layout"
        subtitle="Adjust card layout, width, offsets, date pill & class counts"
        icon="fa-solid fa-arrows-up-down-left-right"
        defaultOpen={true}
      >
        <div>
          <span className="text-[11px] lg-text-secondary block mb-1.5">Schedule Grid Style</span>
          <StudioSegmented
            size="xs"
            value={appSettings.scheduleLayout || 'list'}
            onChange={(v) => updateSettings({ scheduleLayout: v })}
            options={[
              { value: 'list', label: 'Single List' },
              { value: 'two-column', label: '2-Column Grid' },
              { value: 'compact-stack', label: 'Compact Stack' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <StudioSlider
            label="Cards Offset Y"
            value={appSettings.cardsOffsetY ?? 0}
            defaultValue={0}
            min={-80}
            max={160}
            step={2}
            unit="px"
            onChange={(v) => updateSettings({ cardsOffsetY: v })}
            onReset={() => resetSetting('cardsOffsetY')}
          />
          <StudioSlider
            label="Cards Offset X"
            value={appSettings.cardsOffsetX ?? 0}
            defaultValue={0}
            min={-30}
            max={30}
            step={2}
            unit="px"
            onChange={(v) => updateSettings({ cardsOffsetX: v })}
            onReset={() => resetSetting('cardsOffsetX')}
          />
          <StudioSlider
            label="Cards Width"
            value={appSettings.cardsWidthPercent ?? 93}
            defaultValue={DEFAULT_SETTINGS.cardsWidthPercent}
            min={76}
            max={98}
            step={1}
            unit="%"
            onChange={(v) => updateSettings({ cardsWidthPercent: v })}
            onReset={() => resetSetting('cardsWidthPercent')}
          />
        </div>

        <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--lg-border-subtle)' }}>
          <StudioToggle
            label="Show Optional Date / Day Label"
            description="Adds a minimalist glass date capsule beneath the header"
            checked={Boolean(appSettings.showDateLabel)}
            onChange={(v) => updateSettings({ showDateLabel: v })}
          />
          {appSettings.showDateLabel && (
            <input
              type="text"
              value={appSettings.dateLabelText || ''}
              onChange={(e) => updateSettings({ dateLabelText: e.target.value })}
              placeholder="Leave blank for today's date, or type custom text (e.g. BSCS 3A)"
              className="lg-input text-xs"
            />
          )}

          <StudioToggle
            label="Show Subject Count on Day Headers"
            description="Displays subtle class counts (e.g. '3 classes') on each card"
            checked={Boolean(appSettings.showDayBadgeCount)}
            onChange={(v) => updateSettings({ showDayBadgeCount: v })}
          />
        </div>
      </StudioAccordion>

      {/* Custom Draggable Text Elements */}
      <StudioAccordion
        title="Custom Text Elements"
        subtitle="Add motivational quotes, section names, or notes — drag anywhere in preview"
        icon="fa-solid fa-note-sticky"
        badge={(appSettings.customElements?.length || 0) > 0 ? String(appSettings.customElements.length) : undefined}
        defaultOpen={false}
      >
        <form onSubmit={handleAddElement} className="flex items-center gap-2">
          <input
            type="text"
            value={newElText}
            onChange={(e) => setNewElText(e.target.value)}
            placeholder="e.g. BSIT 3A • Dream Big"
            className="lg-input text-xs flex-1"
          />
          <button type="submit" className="lg-btn lg-btn-primary py-2 px-3.5 text-xs shrink-0">
            <i className="fa-solid fa-plus"></i>
            <span>Add</span>
          </button>
        </form>

        {(appSettings.customElements || []).length === 0 ? (
          <p className="text-[11px] lg-text-muted text-center py-2">
            No custom text overlays yet. Add one above and drag it freely on the phone preview!
          </p>
        ) : (
          <div className="space-y-2.5">
            {(appSettings.customElements || []).map((el) => (
              <div
                key={el.id}
                className="p-3 rounded-2xl border space-y-2.5"
                style={{ background: 'var(--lg-surface-subtle)', borderColor: 'var(--lg-border-subtle)' }}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={el.text}
                    onChange={(e) => updateCustomElement(el.id, { text: e.target.value })}
                    className="lg-input text-xs py-1.5 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => deleteCustomElement(el.id)}
                    className="lg-btn lg-btn-danger py-1.5 px-2.5 text-xs"
                    title="Delete element"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <StudioSlider
                    label="Size"
                    value={el.fontSize ?? 10.5}
                    min={7}
                    max={24}
                    step={0.5}
                    unit="px"
                    onChange={(v) => updateCustomElement(el.id, { fontSize: v })}
                  />
                  <StudioSlider
                    label="Glass Pill BG"
                    value={el.bgOpacity ?? 36}
                    min={0}
                    max={90}
                    step={5}
                    unit="%"
                    onChange={(v) => updateCustomElement(el.id, { bgOpacity: v, pill: v > 0 })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                  <StudioColorPicker
                    label="Text Color"
                    value={el.color || '#ffffff'}
                    onChange={(v) => updateCustomElement(el.id, { color: v })}
                  />
                  <select
                    value={el.fontFamily || "'Plus Jakarta Sans', sans-serif"}
                    onChange={(e) => updateCustomElement(el.id, { fontFamily: e.target.value })}
                    className="lg-input text-[11px] py-1.5"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <StudioSlider
                    label="Position X"
                    value={Math.round(el.x ?? 50)}
                    min={5}
                    max={95}
                    unit="%"
                    onChange={(v) => updateCustomElement(el.id, { x: v })}
                  />
                  <StudioSlider
                    label="Position Y"
                    value={Math.round(el.y ?? 88)}
                    min={5}
                    max={96}
                    unit="%"
                    onChange={(v) => updateCustomElement(el.id, { y: v })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioAccordion>
    </div>
  );
}
