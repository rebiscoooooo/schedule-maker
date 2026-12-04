import React, { useEffect, useState, useRef } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import {
  EXPORT_FORMATS,
  copyWallpaperToClipboard,
  encodeWallpaperCanvas,
  exportWallpaper,
  formatFileSize,
  generateHDWallpaperCanvas,
} from '../utils/exportWallpaper';

export default function ExportModal() {
  const { appSettings, exportModalOpen, setExportModalOpen, showToast } = useSchedule();

  const [formatId, setFormatId] = useState('png-hq');
  const [fileName, setFileName] = useState('schedule-lockscreen-1080x2412');
  const [isRendering, setIsRendering] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [encoded, setEncoded] = useState(null);
  const canvasRef = useRef(null);

  // Render exact 1080x2412 canvas when modal opens
  useEffect(() => {
    if (!exportModalOpen) {
      setEncoded(null);
      canvasRef.current = null;
      return;
    }

    let cancelled = false;
    setIsRendering(true);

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
          showToast('Could not generate export preview.', 'danger');
          setExportModalOpen(false);
        }
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [exportModalOpen]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (!exportModalOpen) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await exportWallpaper(appSettings, showToast, {
        formatId,
        fileName,
        preRendered: encoded,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await copyWallpaperToClipboard(appSettings, showToast, canvasRef.current);
    } finally {
      setIsCopying(false);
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
        className="lg-surface lg-modal-card p-5 sm:p-6 max-w-2xl w-full max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-4 mb-5 border-b"
          style={{ borderColor: 'var(--lg-border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center lg-text-accent"
              style={{
                background: 'var(--lg-accent-soft)',
                border: '1px solid var(--lg-accent-border)',
              }}
            >
              <i className="fa-solid fa-arrow-up-from-bracket text-base"></i>
            </div>
            <div>
              <h3 className="text-base font-bold lg-text-primary tracking-tight">
                Export Studio Preview
              </h3>
              <p className="text-[11px] lg-text-muted">
                Exact 1080 × 2412 px Retina Lock Screen Output
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExportModalOpen(false)}
            className="lg-btn lg-btn-glass w-8 h-8 rounded-full"
            aria-label="Close export preview"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left: Actual Rendered 1080x2412 Preview */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div
              className="relative w-[195px] aspect-[1080/2412] rounded-[24px] overflow-hidden border flex items-center justify-center"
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
              ) : encoded?.dataUrl ? (
                <img
                  src={encoded.dataUrl}
                  alt="Exported 1080x2412 Wallpaper Preview"
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>

            {/* Output Specs Pill */}
            <div className="flex items-center gap-2 mt-3 text-[11px] lg-text-muted">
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

          {/* Right: Export Format, Quality & Actions */}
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
                      className="p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-2"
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

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={isRendering || isDownloading || !encoded}
                className="lg-btn lg-btn-primary shimmer-btn flex-1 py-3.5 text-xs font-bold"
              >
                {isDownloading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>Saving Wallpaper...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-download"></i>
                    <span>Download {encoded?.format?.shortLabel || 'HD'}</span>
                  </>
                )}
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
                    <span>Copy Image</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
