import React, { useState } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { exportWallpaper, copyWallpaperToClipboard } from '../../utils/exportWallpaper';
import { StudioToggle } from '../UI/StudioControls';

export default function ExportBar() {
  const { appSettings, updateSettings, showToast, setExportModalOpen } = useSchedule();
  const [isExporting, setIsExporting] = useState(false);
  const [isCopying, setIsCopying] = useState(false);

  const handleQuickDownload = async () => {
    setIsExporting(true);
    try {
      await exportWallpaper(appSettings, showToast, { formatId: 'png-hq' });
    } catch {
      // Handled inside exportWallpaper
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await copyWallpaperToClipboard(appSettings, showToast);
    } catch {
      // Handled inside copyWallpaperToClipboard
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <div
      className="pt-5 border-t space-y-4"
      style={{ borderColor: 'var(--lg-border-subtle)' }}
    >
      {/* Safe Zone Clock Overlay Quick Toggle */}
      <StudioToggle
        label="Preview Lock Screen Clock"
        description="Simulate iOS clock spacing (automatically hidden on export)"
        checked={Boolean(appSettings.showClockOverlay)}
        onChange={(checked) => updateSettings({ showClockOverlay: checked }, { skipHistory: true })}
      />

      {/* Primary Export, Preview Options & Clipboard Actions */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            id="exportWallpaperBtn"
            onClick={handleQuickDownload}
            disabled={isExporting}
            className="lg-btn lg-btn-primary shimmer-btn flex-1 py-3.5 text-[13px] font-bold tracking-tight"
          >
            {isExporting ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Rendering 1080×2412 HD...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-download"></i>
                <span>Download 1080×2412 HD</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="exportPreviewModalBtn"
            onClick={() => setExportModalOpen(true)}
            className="lg-btn lg-btn-glass py-3.5 px-4 text-xs"
            title="Preview wallpaper and choose PNG/JPEG quality"
          >
            <i className="fa-regular fa-eye lg-text-accent"></i>
            <span>Preview &amp; Formats</span>
          </button>

          <button
            type="button"
            id="copyWallpaperBtn"
            onClick={handleCopy}
            disabled={isCopying}
            className="lg-btn lg-btn-glass py-3.5 px-4 text-xs"
            title="Copy wallpaper image directly to clipboard"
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

        <p className="text-[10.5px] text-center lg-text-muted">
          Exports at exact 1080×2412 px Retina resolution &bull; PNG &amp; JPEG quality options available
        </p>
      </div>
    </div>
  );
}
