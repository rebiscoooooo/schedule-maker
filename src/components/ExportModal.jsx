import React, { useEffect, useState, useRef } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import {
  EXPORT_FORMATS,
  copyWallpaperToClipboard,
  encodeWallpaperCanvas,
  exportWallpaper,
  formatFileSize,
  generateHDWallpaperCanvas,
  isIOSDevice,
  isInAppBrowser,
  isRestrictedMobileBrowser,
  openWallpaperInNewTab,
  shareWallpaperFile,
  supportsNativeFileShare,
  triggerBlobDownload,
} from '../utils/exportWallpaper';

export default function ExportModal() {
  const { appSettings, exportModalOpen, setExportModalOpen, showToast } = useSchedule();

  const [formatId, setFormatId] = useState('png-hq');
  const [fileName, setFileName] = useState('schedule-lockscreen-1080x2412');
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const [renderNonce, setRenderNonce] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [encoded, setEncoded] = useState(null);
  const [fullImageOverlay, setFullImageOverlay] = useState(false);
  const canvasRef = useRef(null);

  const onIOS = isIOSDevice();
  const inAppWebView = isInAppBrowser();
  const restrictedMobile = isRestrictedMobileBrowser();
  const showSaveGuide = onIOS || inAppWebView || restrictedMobile;
  const canShareFiles = supportsNativeFileShare(encoded?.format?.mime || 'image/png');

  // Render exact 1080x2412 canvas when modal opens
  useEffect(() => {
    if (!exportModalOpen) {
      setEncoded(null);
      setRenderError(null);
      setFullImageOverlay(false);
      canvasRef.current = null;
      return;
    }

    let cancelled = false;
    setIsRendering(true);
    setRenderError(null);

    (async () => {
      try {
        const canvas = await generateHDWallpaperCanvas(appSettings);
        if (cancelled) return;
        canvasRef.current = canvas;
        const result = await encodeWallpaperCanvas(canvas, formatId);
        if (!cancelled) setEncoded(result);
      } catch (err) {
        console.error('Export preview error:', err);
        if (!cancelled) {
          setRenderError('Could not render wallpaper in this browser. Tap Retry to try safe mode.');
          showToast('Could not generate export preview. Tap Retry.', 'danger');
        }
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [exportModalOpen, renderNonce]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-encode when user switches PNG/JPEG quality preset
  useEffect(() => {
    if (!exportModalOpen || !canvasRef.current) return;
    let cancelled = false;
    setIsRendering(true);
    encodeWallpaperCanvas(canvasRef.current, formatId)
      .then((res) => {
        if (!cancelled) setEncoded(res);
      })
      .finally(() => {
        if (!cancelled) setIsRendering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formatId, exportModalOpen]);

  // Escape key closes modal
  useEffect(() => {
    if (!exportModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setExportModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportModalOpen, setExportModalOpen]);

  if (!exportModalOpen) return null;

  // Synchronous iOS Share Sheet ("Save Image" -> iPhone Photos!)
  const handleSaveToPhotos = async () => {
    if (!encoded) return;
    setIsDownloading(true);
    try {
      const shared = await shareWallpaperFile(encoded, fileName, showToast);
      if (!shared) {
        triggerBlobDownload(encoded, fileName, showToast);
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadFile = async () => {
    setIsDownloading(true);
    try {
      await exportWallpaper(appSettings, showToast, {
        formatId,
        fileName,
        preRendered: encoded,
        preferShare: false,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await copyWallpaperToClipboard(appSettings, showToast, canvasRef.current);
    } catch {
      // Handled with friendly toast inside copyWallpaperToClipboard
    } finally {
      setIsCopying(false);
    }
  };

  const handleOpenFullImage = () => {
    if (!encoded) return;
    const opened = openWallpaperInNewTab(encoded);
    if (!opened) {
      // Popup blocked (common in Messenger/Instagram/Safari WebViews): show in-page full-screen image
      setFullImageOverlay(true);
    }
  };

  const handleRetrySafeMode = async () => {
    setIsRendering(true);
    setRenderError(null);
    try {
      const canvas = await generateHDWallpaperCanvas(appSettings, { forceOffscreen: true });
      canvasRef.current = canvas;
      const result = await encodeWallpaperCanvas(canvas, formatId);
      setEncoded(result);
    } catch (err) {
      console.error('Safe-mode export retry failed:', err);
      setRenderError('Render failed in this browser. Try opening this link in Chrome or Safari.');
      setRenderNonce((n) => n + 1);
    } finally {
      setIsRendering(false);
    }
  };

  return (
    <div
      className="lg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Export Wallpaper Preview"
      onClick={() => setExportModalOpen(false)}
    >
      <div
        className="lg-surface lg-modal-card p-4 sm:p-6 max-w-2xl w-full max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-3.5 mb-4 border-b"
          style={{ borderColor: 'var(--lg-border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center lg-text-accent shrink-0"
              style={{
                background: 'var(--lg-accent-soft)',
                border: '1px solid var(--lg-accent-border)',
              }}
            >
              <i className="fa-solid fa-arrow-up-from-bracket text-base"></i>
            </div>
            <div>
              <h3 className="text-base font-bold lg-text-primary tracking-tight">
                {onIOS
                  ? 'Save to iPhone'
                  : inAppWebView || restrictedMobile
                  ? 'Save Wallpaper'
                  : 'Export Studio Preview'}
              </h3>
              <p className="text-[11px] lg-text-muted">
                Exact 1080 × 2412 px Retina Lock Screen Output
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExportModalOpen(false)}
            className="lg-btn lg-btn-glass w-8 h-8 rounded-full shrink-0"
            aria-label="Close export preview"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* iOS / In-App Browser Save Instructions Callout */}
        {showSaveGuide && (
          <div
            className="mb-4 p-3 rounded-2xl text-[11.5px] flex items-start gap-2.5 border"
            style={{
              background: 'var(--lg-accent-soft)',
              borderColor: 'var(--lg-accent-border)',
            }}
          >
            <i
              className={`${
                onIOS ? 'fa-brands fa-apple' : 'fa-solid fa-mobile-screen-button'
              } text-base lg-text-accent mt-0.5 shrink-0`}
            ></i>
            <div className="lg-text-secondary leading-relaxed">
              {onIOS ? (
                <>
                  <strong className="lg-text-primary">Saving on iPhone / iPad:</strong>{' '}
                  {canShareFiles ? (
                    <>
                      Tap <strong className="lg-text-primary">Save to iPhone Photos</strong> below and choose{' '}
                      <strong className="lg-text-primary">&ldquo;Save Image&rdquo;</strong>, or{' '}
                      <strong className="lg-text-primary">press &amp; hold</strong> the wallpaper preview to save directly to Photos.
                    </>
                  ) : (
                    <>
                      <strong className="lg-text-primary">Press &amp; hold</strong> the wallpaper image below and tap{' '}
                      <strong className="lg-text-primary">&ldquo;Save to Photos&rdquo;</strong> (works even inside Messenger/Facebook!).
                    </>
                  )}
                </>
              ) : (
                <>
                  <strong className="lg-text-primary">In-App / Mobile Browser:</strong>{' '}
                  {canShareFiles ? (
                    <>
                      Tap <strong className="lg-text-primary">Share / Save Wallpaper</strong> below, or{' '}
                      <strong className="lg-text-primary">press &amp; hold</strong> the preview image (or tap{' '}
                      <strong className="lg-text-primary">Open Full Image</strong>) to save directly to your Gallery.
                    </>
                  ) : (
                    <>
                      Tap <strong className="lg-text-primary">Download</strong> below, or{' '}
                      <strong className="lg-text-primary">press &amp; hold</strong> the preview image / tap{' '}
                      <strong className="lg-text-primary">Open Full Image</strong> if your browser blocks direct downloads.
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left: Actual Rendered 1080x2412 Preview (Long-Press Saveable on iOS & Android!) */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div
              className="relative w-[136px] sm:w-[168px] md:w-[195px] aspect-[1080/2412] rounded-[22px] overflow-hidden border flex items-center justify-center"
              style={{
                background: '#020617',
                borderColor: 'var(--lg-border-strong)',
                boxShadow: '0 22px 50px -12px rgba(0, 0, 0, 0.55)',
              }}
            >
              {isRendering && !encoded ? (
                <div className="text-center space-y-2 p-4">
                  <i className="fa-solid fa-spinner fa-spin text-xl text-sky-400"></i>
                  <div className="text-[11px] text-slate-300 font-medium">
                    Rendering 1080×2412...
                  </div>
                </div>
              ) : renderError && !encoded ? (
                <div className="text-center space-y-2.5 p-4">
                  <i className="fa-solid fa-triangle-exclamation text-xl text-amber-400"></i>
                  <div className="text-[10.5px] text-slate-300 leading-snug">{renderError}</div>
                  <button
                    type="button"
                    onClick={handleRetrySafeMode}
                    className="lg-btn lg-btn-primary py-1.5 px-3 text-[11px]"
                  >
                    <i className="fa-solid fa-rotate-right"></i>
                    <span>Retry</span>
                  </button>
                </div>
              ) : encoded?.dataUrl ? (
                <img
                  src={encoded.dataUrl}
                  alt="Exported 1080x2412 Wallpaper Preview"
                  className="w-full h-full object-cover"
                  style={{
                    WebkitTouchCallout: 'default',
                    WebkitUserSelect: 'auto',
                    userSelect: 'auto',
                    pointerEvents: 'auto',
                  }}
                />
              ) : null}
            </div>

            {showSaveGuide && encoded?.dataUrl && (
              <p className="text-[10.5px] lg-text-accent font-medium mt-2 text-center">
                <i className="fa-solid fa-hand-pointer mr-1"></i>
                Press &amp; hold image to {onIOS ? 'Save to Photos' : 'Save to Gallery'}
              </p>
            )}

            {/* Instant Above-the-Fold Mobile Save CTA on iOS & In-App Browsers so user never needs to scroll! */}
            {showSaveGuide && (
              <div className="w-full flex flex-col gap-2 mt-3 md:hidden">
                {canShareFiles ? (
                  <button
                    type="button"
                    onClick={handleSaveToPhotos}
                    disabled={isRendering || isDownloading || !encoded}
                    className="lg-btn lg-btn-primary shimmer-btn w-full py-3 text-xs font-bold"
                  >
                    <i className="fa-solid fa-arrow-up-from-bracket"></i>
                    <span>{onIOS ? 'Save to iPhone Photos' : 'Share / Save Wallpaper'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadFile}
                    disabled={isRendering || isDownloading || !encoded}
                    className="lg-btn lg-btn-primary shimmer-btn w-full py-3 text-xs font-bold"
                  >
                    <i className="fa-solid fa-download"></i>
                    <span>Download Image File</span>
                  </button>
                )}
              </div>
            )}

            {/* Output Specs Pill */}
            <div className="flex items-center gap-2 mt-2.5 text-[11px] lg-text-muted">
              <span
                className="px-2.5 py-1 rounded-full font-mono font-semibold"
                style={{
                  background: 'var(--lg-surface-subtle)',
                  border: '1px solid var(--lg-border-subtle)',
                  color: 'var(--lg-text-primary)',
                }}
              >
                {encoded ? `${encoded.width} × ${encoded.height}` : '1080 × 2412'}
              </span>
              <span
                className="px-2.5 py-1 rounded-full font-mono"
                style={{
                  background: 'var(--lg-surface-subtle)',
                  border: '1px solid var(--lg-border-subtle)',
                }}
              >
                {isRendering ? 'Calculating...' : formatFileSize(encoded?.sizeBytes)}
              </span>
            </div>
          </div>

          {/* Right: Export Format, Quality & Save Actions */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold lg-text-secondary block">
                Format &amp; Quality
              </label>
              <div className="grid grid-cols-1 gap-2">
                {EXPORT_FORMATS.map((fmt) => {
                  const active = formatId === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setFormatId(fmt.id)}
                      className="p-2.5 sm:p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-2"
                      style={{
                        background: active ? 'var(--lg-accent-soft)' : 'var(--lg-surface-subtle)',
                        borderColor: active ? 'var(--lg-accent-border)' : 'var(--lg-border-subtle)',
                      }}
                    >
                      <div>
                        <div className="text-xs font-bold lg-text-primary">{fmt.label}</div>
                        <div className="text-[10.5px] lg-text-muted mt-0.5">{fmt.description}</div>
                      </div>
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] shrink-0"
                        style={{
                          background: active ? 'var(--lg-accent)' : 'var(--lg-pill-track)',
                          color: active ? '#ffffff' : 'transparent',
                          border: active ? 'none' : '1px solid var(--lg-border)',
                        }}
                      >
                        <i className="fa-solid fa-check"></i>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold lg-text-secondary block mb-1.5">
                File Name
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="lg-input text-xs font-mono"
                />
                <span
                  className="text-xs font-mono px-2.5 py-2 rounded-xl border lg-text-muted shrink-0"
                  style={{
                    background: 'var(--lg-surface-subtle)',
                    borderColor: 'var(--lg-border-subtle)',
                  }}
                >
                  .{encoded?.format?.ext || 'png'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              {/* On iOS / Share-capable mobile: prominent 1-tap Save to Photos button */}
              {onIOS && canShareFiles && (
                <button
                  type="button"
                  onClick={handleSaveToPhotos}
                  disabled={isRendering || isDownloading || !encoded}
                  className="lg-btn lg-btn-primary shimmer-btn w-full py-3.5 text-xs font-bold"
                >
                  <i className="fa-solid fa-arrow-up-from-bracket"></i>
                  <span>Save to iPhone Photos</span>
                </button>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  disabled={isRendering || isDownloading || !encoded}
                  className={`lg-btn ${
                    onIOS && canShareFiles ? 'lg-btn-glass' : 'lg-btn-primary shimmer-btn'
                  } flex-1 py-3.5 text-xs font-bold`}
                >
                  {isDownloading ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      <span>Saving Wallpaper...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-download"></i>
                      <span>
                        {onIOS ? 'Download to Files' : `Download ${encoded?.format?.shortLabel || 'HD'}`}
                      </span>
                    </>
                  )}
                </button>

                {!onIOS && canShareFiles && (
                  <button
                    type="button"
                    onClick={handleSaveToPhotos}
                    disabled={isRendering || isDownloading || !encoded}
                    className="lg-btn lg-btn-glass py-3.5 px-4 text-xs"
                    title="Share wallpaper via native Share Sheet"
                  >
                    <i className="fa-solid fa-share-nodes lg-text-accent"></i>
                    <span>Share</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleOpenFullImage}
                  disabled={isRendering || !encoded}
                  className="lg-btn lg-btn-glass py-3.5 px-3.5 text-xs"
                  title="Open full-resolution 1080×2412 image for direct right-click or long-press saving"
                >
                  <i className="fa-solid fa-up-right-from-square lg-text-accent"></i>
                  <span>Open Image</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={isRendering || isCopying || !encoded}
                  className="lg-btn lg-btn-glass py-3.5 px-4 text-xs"
                >
                  {isCopying ? (
                    <i className="fa-solid fa-spinner fa-spin lg-text-accent"></i>
                  ) : (
                    <>
                      <i className="fa-regular fa-copy lg-text-accent"></i>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* In-Page Full-Resolution Image Overlay (fallback when WebView blocks popups & downloads) */}
      {fullImageOverlay && encoded?.dataUrl && (
        <div
          className="fixed inset-0 z-[130] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 gap-3"
          onClick={(e) => {
            e.stopPropagation();
            setFullImageOverlay(false);
          }}
        >
          <div className="flex items-center justify-between w-full max-w-sm text-white text-xs">
            <span className="font-semibold">
              <i className="fa-solid fa-hand-pointer mr-1.5 text-sky-400"></i>
              Press &amp; hold (or right-click) image to Save
            </span>
            <button
              type="button"
              onClick={() => setFullImageOverlay(false)}
              className="lg-btn lg-btn-glass w-8 h-8 rounded-full text-white"
              aria-label="Close full image view"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <img
            src={encoded.dataUrl}
            alt="Full 1080x2412 Wallpaper"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82dvh] max-w-full rounded-2xl shadow-2xl border border-white/15"
            style={{
              WebkitTouchCallout: 'default',
              WebkitUserSelect: 'auto',
              userSelect: 'auto',
            }}
          />
        </div>
      )}
    </div>
  );
}
