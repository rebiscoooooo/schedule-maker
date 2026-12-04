import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { DAYS_OF_WEEK } from '../../constants/config';
import {
  computeOverlayBackground,
  computePhotoFilter,
  computeWallpaperBackgroundStyle,
  getFormattedCurrentDate,
  hexToRgba,
  NOISE_DATA_URL,
} from '../../utils/styleEngine';
import WallpaperHeader from './WallpaperHeader';
import DayCard from './DayCard';
import EmptyState from './EmptyState';

export default function PhoneMockup() {
  const {
    scheduleData,
    appSettings,
    activeCustomTheme,
    updateSettings,
    updateCustomElement,
    totalSubjectCount,
  } = useSchedule();

  const stageRef = useRef(null);
  const wallpaperAreaRef = useRef(null);
  const contentBodyRef = useRef(null);
  const cardsContainerRef = useRef(null);

  // Dynamically fit 380x824 phone mockup to any container width (320px iPhone SE up to 4K Desktop)
  const [stageWidth, setStageWidth] = useState(420);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidth(w);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const userScale = (appSettings.previewScale || 100) / 100;
  const fitScale = Math.min(1, Math.max(0.58, (stageWidth - 6) / 380));
  const effectiveScale = Math.min(userScale, fitScale);

  // Unified drag interaction state: null | { type: 'photo' | 'cards' | 'element', id?, startX, startY, initA, initB }
  const [dragMode, setDragMode] = useState(null);
  const dragRef = useRef(null);

  const bgMode = appSettings.bgMode || (appSettings.customBg ? 'photo' : 'theme');
  const showCustomPhoto = bgMode === 'photo' && Boolean(appSettings.customBg);

  // Auto-fit cards-container scale inside content-body so nothing ever clips
  const triggerAutoAdjust = useCallback(() => {
    if (!contentBodyRef.current || !cardsContainerRef.current) return;
    const cardsEl = cardsContainerRef.current;
    const bodyEl = contentBodyRef.current;

    const offsetX = appSettings.cardsOffsetX ?? 0;
    const offsetY = appSettings.cardsOffsetY ?? 0;
    cardsEl.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1)`;

    const timer = setTimeout(() => {
      if (!contentBodyRef.current || !cardsContainerRef.current) return;
      const padBottom = parseFloat(window.getComputedStyle(bodyEl).paddingBottom) || 0;
      const availableHeight = bodyEl.clientHeight - padBottom - Math.max(0, offsetY);
      const contentHeight = cardsEl.scrollHeight;

      if (contentHeight > availableHeight && availableHeight > 80) {
        const scaleRatio = Math.max(0.55, Math.min(1, (availableHeight / contentHeight) * 0.98));
        cardsEl.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scaleRatio})`;
      } else {
        cardsEl.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1)`;
      }
    }, 24);

    return () => clearTimeout(timer);
  }, [appSettings.cardsOffsetX, appSettings.cardsOffsetY]);

  useEffect(() => {
    const cleanup = triggerAutoAdjust();
    return cleanup;
  }, [
    scheduleData,
    appSettings.showHeader,
    appSettings.showHeaderClass,
    appSettings.showHeaderSchedule,
    appSettings.showHeaderSemester,
    appSettings.headerClass,
    appSettings.headerSchedule,
    appSettings.headerSemester,
    appSettings.headerClassSize,
    appSettings.headerScheduleSize,
    appSettings.headerSemesterSize,
    appSettings.headerFontWeight,
    appSettings.headerTopOffset,
    appSettings.headerGap,
    appSettings.cardPaddingX,
    appSettings.cardPaddingY,
    appSettings.cardSpacing,
    appSettings.cardBorderThickness,
    appSettings.cardsWidthPercent,
    appSettings.cardLayout,
    appSettings.scheduleLayout,
    appSettings.subjectFontSize,
    appSettings.timeFontSize,
    appSettings.roomFontSize,
    appSettings.showDateLabel,
    appSettings.showDayBadgeCount,
    appSettings.decorativeElement,
    appSettings.previewScale,
    triggerAutoAdjust,
  ]);

  useEffect(() => {
    window.addEventListener('resize', triggerAutoAdjust);
    return () => window.removeEventListener('resize', triggerAutoAdjust);
  }, [triggerAutoAdjust]);

  const getPointerCoords = (e) => {
    if (e.touches && e.touches.length > 0) {
      return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
    }
    return { clientX: e.clientX, clientY: e.clientY };
  };

  // Start dragging background photo (header is locked & non-draggable to prevent misalignment)
  const handlePhotoDragStart = (e) => {
    if (!showCustomPhoto) return;
    if (
      e.target.closest('.class-row') ||
      e.target.closest('.day-title') ||
      e.target.closest('.custom-wallpaper-element') ||
      e.target.closest('.cards-drag-handle')
    ) {
      return;
    }
    const { clientX, clientY } = getPointerCoords(e);
    dragRef.current = {
      type: 'photo',
      startX: clientX,
      startY: clientY,
      initA: appSettings.customBgPosX ?? 50,
      initB: appSettings.customBgPosY ?? 50,
    };
    setDragMode('photo');
  };

  // Start dragging Cards Container vertical offset
  const handleCardsDragStart = (e) => {
    e.stopPropagation();
    const { clientX, clientY } = getPointerCoords(e);
    dragRef.current = {
      type: 'cards',
      startX: clientX,
      startY: clientY,
      initA: appSettings.cardsOffsetX ?? 0,
      initB: appSettings.cardsOffsetY ?? 0,
    };
    setDragMode('cards');
  };

  // Start dragging a Custom Text Element
  const handleCustomElDragStart = (e, el) => {
    e.stopPropagation();
    const { clientX, clientY } = getPointerCoords(e);
    dragRef.current = {
      type: 'element',
      id: el.id,
      startX: clientX,
      startY: clientY,
      initA: el.x ?? 50,
      initB: el.y ?? 88,
    };
    setDragMode('element');
  };

  useEffect(() => {
    if (!dragMode) return;

    const scaleFactor = effectiveScale || 1;

    const handleMove = (e) => {
      const state = dragRef.current;
      if (!state) return;
      const { clientX, clientY } = getPointerCoords(e);
      const dx = (clientX - state.startX) / scaleFactor;
      const dy = (clientY - state.startY) / scaleFactor;

      if (state.type === 'photo') {
        const nextX = Math.max(0, Math.min(100, Math.round(state.initA - dx * 0.32)));
        const nextY = Math.max(0, Math.min(100, Math.round(state.initB - dy * 0.26)));
        updateSettings({ customBgPosX: nextX, customBgPosY: nextY });
      } else if (state.type === 'cards') {
        const nextY = Math.max(-80, Math.min(160, Math.round(state.initB + dy)));
        updateSettings({ cardsOffsetY: nextY });
      } else if (state.type === 'element' && wallpaperAreaRef.current) {
        const rect = wallpaperAreaRef.current.getBoundingClientRect();
        const pctDx = (dx / (rect.width / scaleFactor)) * 100;
        const pctDy = (dy / (rect.height / scaleFactor)) * 100;
        const nextX = Math.max(5, Math.min(95, Math.round((state.initA + pctDx) * 10) / 10));
        const nextY = Math.max(5, Math.min(96, Math.round((state.initB + pctDy) * 10) / 10));
        updateCustomElement(state.id, { x: nextX, y: nextY });
      }
    };

    const handleEnd = () => {
      dragRef.current = null;
      setDragMode(null);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [dragMode, effectiveScale, updateSettings, updateCustomElement]);

  // Compute wallpaper layers
  const bgInlineStyle = computeWallpaperBackgroundStyle(appSettings, activeCustomTheme);
  const photoFilter = computePhotoFilter(appSettings);
  const overlayBg = computeOverlayBackground(appSettings);
  const vignetteStrength = (appSettings.bgVignette ?? 0) / 100;
  const noiseStrength = (appSettings.bgNoise ?? 0) / 100;
  const bgOpacity = (appSettings.bgOpacity ?? 100) / 100;

  const photoScale = (appSettings.customBgScale || 100) / 100;
  const photoPosX = appSettings.customBgPosX ?? 50;
  const photoPosY = appSettings.customBgPosY ?? 50;

  const scaleClass = `scale-${appSettings.previewScale || 100}`;
  const themeClass = bgMode === 'theme' ? `theme-${appSettings.theme || 'obsidian'}` : '';
  const islandClass = `island-${appSettings.dynamicIslandStyle || 'standard'}`;
  const clockClass = `clock-${appSettings.clockStyle || 'ios-bold'}`;
  const layoutClass =
    appSettings.scheduleLayout === 'two-column' ? 'layout-two-column' : '';

  const nonPhotoFilter =
    !showCustomPhoto && photoFilter !== 'none' ? photoFilter : undefined;

  const scaledStageHeight = Math.ceil(824 * effectiveScale) + 14;

  return (
    <div ref={stageRef} className="phone-stage">
      <div
        className="phone-scale-box"
        style={{
          height: `${scaledStageHeight}px`,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          overflow: 'visible',
        }}
      >
        <div
          className={`phone-wrapper ${scaleClass}`}
          style={{
            transform: `scale(${effectiveScale})`,
            transformOrigin: 'top center',
          }}
        >
          <div className="phone-mockup">
          {/* Dynamic Island (Preview hardware frame — excluded from export) */}
          <div className={`phone-notch ${islandClass}`} aria-hidden="true">
            <div className="notch-sensor"></div>
            <div className="notch-camera"></div>
          </div>

          {/* Optional Lock Screen Safe Zone Guides (Preview only) */}
          {appSettings.showSafeZoneGuides && (
            <div className="safe-zone-guides" aria-hidden="true">
              <div className="safe-zone-clock-box">iOS Clock Safe Zone</div>
              <div className="safe-zone-bottom-box">Flashlight &amp; Home Bar Zone</div>
            </div>
          )}

          {/* Optional Lock Screen Clock & Status Overlay (Preview only) */}
          <div
            id="lockscreen-overlay"
            className={`lockscreen-overlay ${!appSettings.showClockOverlay ? 'hidden-overlay' : ''}`}
            aria-hidden="true"
          >
            <div
              className="status-bar-preview"
              style={{ color: appSettings.clockColor || '#ffffff' }}
            >
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <i className="fa-solid fa-signal text-[9px]"></i>
                <i className="fa-solid fa-wifi text-[9px]"></i>
                <i className="fa-solid fa-battery-full text-xs"></i>
              </div>
            </div>
            <div
              className={`clock-preview ${clockClass}`}
              style={{
                color: appSettings.clockColor || '#ffffff',
                opacity: (appSettings.clockOpacity ?? 95) / 100,
              }}
            >
              <div className="clock-date">{getFormattedCurrentDate()}</div>
              <div className="clock-time">9:41</div>
            </div>
          </div>

          {/* Home Indicator Bar (Preview only) */}
          <div className="phone-home-indicator" aria-hidden="true"></div>

          {/* ==============================================================
              EXPORT ROOT: #wallpaper-area (360 x 804 -> 1080 x 2412 HD)
              ============================================================== */}
          <div
            id="wallpaper-area"
            ref={wallpaperAreaRef}
            className={`wallpaper-canvas-root ${themeClass} ${showCustomPhoto ? 'is-draggable' : ''} ${
              dragMode === 'photo' ? 'is-dragging' : ''
            }`}
            onMouseDown={handlePhotoDragStart}
            onTouchStart={handlePhotoDragStart}
          >
            {/* Base Theme / Solid / Gradient Layer with Optical Filters & Opacity */}
            {!showCustomPhoto && (
              <div
                className={`wallpaper-base-layer ${themeClass}`}
                style={{
                  ...bgInlineStyle,
                  filter: nonPhotoFilter,
                  opacity: bgOpacity,
                }}
              />
            )}

            {/* Custom Uploaded Photo Layer */}
            {showCustomPhoto && (
              <div
                id="wallpaper-photo-container"
                className="wallpaper-photo-container"
                style={{ display: 'block', opacity: bgOpacity }}
              >
                <div
                  id="wallpaper-custom-bg"
                  className="wallpaper-bg-image"
                  style={{
                    backgroundImage: `url("${appSettings.customBg}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: `${photoPosX}% ${photoPosY}%`,
                    backgroundRepeat: 'no-repeat',
                    transform: `scale(${photoScale})`,
                    transformOrigin: 'center center',
                    filter: photoFilter,
                  }}
                />
              </div>
            )}

            {/* Color / Darkening / Light Overlay Veil */}
            {overlayBg && (
              <div
                id="wallpaper-bg-overlay"
                className="wallpaper-bg-overlay"
                style={{ display: 'block', background: overlayBg }}
              />
            )}

            {/* Vignette Effect */}
            {vignetteStrength > 0 && (
              <div
                className="wallpaper-vignette"
                style={{
                  background: `radial-gradient(ellipse at center, transparent ${Math.round(
                    58 - vignetteStrength * 28
                  )}%, rgba(0, 0, 0, ${(vignetteStrength * 0.85).toFixed(2)}) 100%)`,
                }}
              />
            )}

            {/* Fine Film Grain / Noise Texture */}
            {noiseStrength > 0 && (
              <div
                className="wallpaper-noise"
                style={{
                  backgroundImage: NOISE_DATA_URL,
                  opacity: noiseStrength,
                }}
              />
            )}

            {/* Full-Canvas Decorative Effects */}
            {appSettings.decorativeElement === 'ambient-stars' && (
              <div className="wallpaper-decor-layer">
                {[
                  { top: '14%', left: '16%', s: 3, o: 0.55 },
                  { top: '20%', left: '84%', s: 2.5, o: 0.45 },
                  { top: '31%', left: '10%', s: 2, o: 0.35 },
                  { top: '28%', left: '90%', s: 3, o: 0.5 },
                  { top: '76%', left: '14%', s: 2.5, o: 0.4 },
                  { top: '86%', left: '82%', s: 3, o: 0.45 },
                ].map((dot, idx) => (
                  <span
                    key={idx}
                    style={{
                      position: 'absolute',
                      top: dot.top,
                      left: dot.left,
                      width: `${dot.s}px`,
                      height: `${dot.s}px`,
                      borderRadius: '50%',
                      background: appSettings.headerTextColor || '#ffffff',
                      opacity: dot.o,
                      boxShadow: `0 0 8px ${appSettings.headerTextColor || '#ffffff'}`,
                    }}
                  />
                ))}
              </div>
            )}

            {appSettings.decorativeElement === 'corner-frame' && (
              <div
                className="wallpaper-decor-layer"
                style={{
                  inset: '14px',
                  width: 'auto',
                  height: 'auto',
                  borderRadius: '26px',
                  border: `1px solid ${hexToRgba(appSettings.headerTextColor || '#ffffff', 0.16, [255, 255, 255])}`,
                }}
              />
            )}

            {/* Schedule Header (Fixed & Centered — non-draggable to prevent misalignment) */}
            <WallpaperHeader />

            {/* Content Body with Liquid Glass Day Cards */}
            <div ref={contentBodyRef} className="content-body">
              {/* Preview-only vertical position handle (excluded on export) */}
              {totalSubjectCount > 0 && (
                <div
                  className={`cards-drag-handle ${dragMode === 'cards' ? 'active' : ''}`}
                  data-export-ignore="true"
                  onMouseDown={handleCardsDragStart}
                  onTouchStart={handleCardsDragStart}
                  title="Drag up or down to adjust schedule cards position"
                >
                  <i className="fa-solid fa-arrows-up-down mr-1"></i>
                  Move Cards
                </div>
              )}

              <div
                ref={cardsContainerRef}
                className={`cards-container ${layoutClass}`}
                style={{ gap: `${appSettings.cardSpacing ?? 8}px` }}
              >
                {totalSubjectCount === 0 && <EmptyState />}
                {DAYS_OF_WEEK.map((day) => (
                  <DayCard key={day} day={day} items={scheduleData[day] || []} />
                ))}
              </div>
            </div>

            {/* User-Added Draggable Custom Text Elements */}
            {(appSettings.customElements || []).map((el) => {
              const bgAlpha = (el.bgOpacity ?? 36) / 100;
              return (
                <div
                  key={el.id}
                  className="custom-wallpaper-element"
                  data-backdrop-blur={bgAlpha > 0 ? '14' : undefined}
                  onMouseDown={(e) => handleCustomElDragStart(e, el)}
                  onTouchStart={(e) => handleCustomElDragStart(e, el)}
                  style={{
                    left: `${el.x ?? 50}%`,
                    top: `${el.y ?? 88}%`,
                    fontSize: `${el.fontSize ?? 10.5}px`,
                    fontWeight: el.fontWeight ?? 600,
                    fontFamily: el.fontFamily || "'Plus Jakarta Sans', sans-serif",
                    color: el.color || '#ffffff',
                    padding: bgAlpha > 0 ? '4px 12px' : '2px 4px',
                    borderRadius: bgAlpha > 0 ? '999px' : '4px',
                    background: bgAlpha > 0 ? hexToRgba(appSettings.cardTintColor || '#0e1526', bgAlpha) : 'transparent',
                    border:
                      bgAlpha > 0
                        ? `1px solid ${hexToRgba(appSettings.cardBorderColor || '#ffffff', 0.24, [255, 255, 255])}`
                        : 'none',
                    backdropFilter: bgAlpha > 0 ? 'blur(14px)' : 'none',
                    WebkitBackdropFilter: bgAlpha > 0 ? 'blur(14px)' : 'none',
                    textShadow: '0 2px 8px rgba(0, 0, 0, 0.45)',
                  }}
                  title="Drag to reposition custom text"
                >
                  {el.text}
                </div>
              );
            })}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
