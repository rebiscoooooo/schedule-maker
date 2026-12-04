import React, { useState } from 'react';

/**
 * Collapsible Liquid Glass Accordion Section with optional Reset button
 */
export function StudioAccordion({
  title,
  subtitle,
  icon,
  defaultOpen = true,
  onReset,
  badge,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="lg-accordion">
      <div className="flex items-center justify-between pr-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="lg-accordion-trigger flex-1"
          aria-expanded={open}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <span
                className="w-7 h-7 rounded-[10px] flex items-center justify-center text-xs shrink-0"
                style={{
                  background: 'var(--lg-accent-soft)',
                  color: 'var(--lg-accent-text)',
                  border: '1px solid var(--lg-accent-border)',
                }}
              >
                <i className={icon}></i>
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-semibold tracking-tight lg-text-primary truncate">
                  {title}
                </span>
                {badge && (
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: 'var(--lg-accent-soft)',
                      color: 'var(--lg-accent-text)',
                    }}
                  >
                    {badge}
                  </span>
                )}
              </div>
              {subtitle && (
                <div className="text-[10.5px] lg-text-muted truncate">{subtitle}</div>
              )}
            </div>
          </div>
          <i
            className={`fa-solid fa-chevron-down text-[10px] lg-text-muted transition-transform duration-200 ml-2 ${
              open ? 'rotate-180' : ''
            }`}
          ></i>
        </button>

        {onReset && open && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReset();
            }}
            className="text-[10.5px] font-medium px-2 py-1 rounded-lg lg-text-muted hover:lg-text-primary transition-colors"
            style={{ background: 'var(--lg-surface-subtle)' }}
            title={`Reset ${title}`}
          >
            Reset
          </button>
        )}
      </div>

      {open && <div className="lg-accordion-body space-y-3.5">{children}</div>}
    </div>
  );
}

/**
 * Apple-style Slider with live value badge and single-setting reset button
 */
export function StudioSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  defaultValue,
  onChange,
  onReset,
  hint,
}) {
  const numVal = Number(value ?? defaultValue ?? min);
  const pct = max > min ? Math.max(0, Math.min(100, ((numVal - min) / (max - min)) * 100)) : 0;
  const isModified = defaultValue !== undefined && Math.abs(numVal - defaultValue) > 0.001;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <span className="font-medium lg-text-secondary">{label}</span>
        <div className="flex items-center gap-1.5">
          {isModified && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-[10px] lg-text-muted hover:lg-text-accent transition-colors px-1"
              title={`Reset ${label}`}
            >
              <i className="fa-solid fa-rotate-left"></i>
            </button>
          )}
          <span
            className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums"
            style={{
              background: 'var(--lg-pill-track)',
              color: 'var(--lg-accent-text)',
              border: '1px solid var(--lg-border-subtle)',
            }}
          >
            {typeof value === 'number' && !Number.isInteger(step) ? numVal.toFixed(1) : numVal}
            {unit}
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={numVal}
        onChange={(e) => {
          const parsed = Number.isInteger(step) ? parseInt(e.target.value, 10) : parseFloat(e.target.value);
          onChange(parsed);
        }}
        className="lg-slider"
        style={{
          background: `linear-gradient(to right, var(--lg-accent) 0%, var(--lg-accent) ${pct}%, var(--lg-slider-track) ${pct}%, var(--lg-slider-track) 100%)`,
        }}
      />
      {hint && <p className="text-[10px] lg-text-muted">{hint}</p>}
    </div>
  );
}

/**
 * Apple iOS Toggle Switch row
 */
export function StudioToggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-0.5">
      <div className="min-w-0">
        <div className="text-[12px] font-medium lg-text-primary">{label}</div>
        {description && <div className="text-[10.5px] lg-text-muted leading-snug">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={`lg-switch ${checked ? 'checked' : ''}`}
      >
        <span className="lg-switch-knob" />
      </button>
    </div>
  );
}

/**
 * Interactive Color Picker Row with quick swatches
 */
export function StudioColorPicker({ label, value, onChange, onReset, swatches }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <span className="text-[11.5px] font-medium lg-text-secondary truncate">{label}</span>
      <div className="flex items-center gap-1.5 shrink-0">
        {swatches &&
          swatches.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              className="w-5 h-5 rounded-full transition-transform hover:scale-110"
              style={{
                background: hex,
                border: value?.toLowerCase() === hex.toLowerCase()
                  ? '2px solid var(--lg-accent)'
                  : '1px solid var(--lg-border-strong)',
              }}
              title={hex}
            />
          ))}
        <label className="relative flex items-center gap-1.5 cursor-pointer">
          <input
            type="color"
            value={value || '#ffffff'}
            onChange={(e) => onChange(e.target.value)}
            className="lg-color-input"
          />
          <span className="font-mono text-[10px] lg-text-muted uppercase hidden sm:inline">
            {value}
          </span>
        </label>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-[10px] lg-text-muted hover:lg-text-accent px-1"
            title={`Reset ${label}`}
          >
            <i className="fa-solid fa-rotate-left"></i>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Apple Segmented Control
 */
export function StudioSegmented({ options, value, onChange, size = 'sm' }) {
  return (
    <div className="lg-segmented">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`lg-segmented-item ${isActive ? 'active' : ''}`}
            style={{
              padding: size === 'xs' ? '5px 8px' : '7px 10px',
              fontSize: size === 'xs' ? '11px' : '11.5px',
            }}
          >
            {opt.icon && <i className={`${opt.icon} text-[11px]`}></i>}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
