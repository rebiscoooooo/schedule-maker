import React, { useState } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import {
  parseScheduleText,
  extractSemesterFromText,
  extractTextFromPdf,
  extractTextFromImage,
} from '../../utils/importer';
import { StudioToggle } from '../UI/StudioControls';

const FULL_COVER_INPUT_STYLE = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  cursor: 'pointer',
  zIndex: 2,
  fontSize: 0,
};

const IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/*';

export default function SmartImportTab() {
  const { importClasses, setOcrModal, showToast, updateSettings } = useSchedule();
  const [rawText, setRawText] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [syncSemester, setSyncSemester] = useState(true);
  const [lastSummary, setLastSummary] = useState(null);

  const runParseAndImport = (text, sourceLabel) => {
    const parsedItems = parseScheduleText(text);
    const detectedSemester = extractSemesterFromText(text);

    if (parsedItems.length === 0) {
      setLastSummary(null);
      showToast('No valid class rows were recognized. Check the extracted text below.', 'warning');
      return;
    }

    const count = importClasses(parsedItems, { replace: replaceExisting });
    if (syncSemester && detectedSemester) {
      updateSettings({ headerSemester: detectedSemester });
    }

    const uniqueSubjects = new Set(parsedItems.map((i) => i.subject)).size;
    setLastSummary({
      sessions: parsedItems.length,
      added: count,
      subjects: uniqueSubjects,
      semester: detectedSemester,
    });

    const semNote = syncSemester && detectedSemester ? ` • Semester synced` : '';
    showToast(
      `${sourceLabel}: Imported ${count} class sessions (${uniqueSubjects} subjects)${semNote}!`,
      'success'
    );
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrModal({ visible: true, progress: 20, status: 'Extracting table from PDF...' });

    try {
      const fullText = await extractTextFromPdf(file, ({ progress, status }) => {
        setOcrModal((prev) => ({ ...prev, progress, status }));
      });

      setRawText(fullText);
      runParseAndImport(fullText, 'PDF parsed');
    } catch (err) {
      console.error('PDF Parsing Error:', err);
      showToast('Failed to parse this PDF document.', 'danger');
    } finally {
      setOcrModal({ visible: false, progress: 0, status: '' });
      e.target.value = '';
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrModal({ visible: true, progress: 10, status: 'Initializing OCR engine...' });

    try {
      const fullText = await extractTextFromImage(file, ({ progress, status }) => {
        setOcrModal((prev) => ({
          ...prev,
          ...(progress ? { progress } : {}),
          ...(status ? { status } : {}),
        }));
      });

      setRawText(fullText);
      runParseAndImport(fullText, 'Image scanned');
    } catch (err) {
      console.error('Image OCR Error:', err);
      showToast("Couldn't read text clearly from this image. Please ensure good lighting.", 'danger');
    } finally {
      setOcrModal({ visible: false, progress: 0, status: '' });
      e.target.value = '';
    }
  };

  const handleTextImport = () => {
    if (!rawText || !rawText.trim()) {
      showToast('Please paste your schedule text first.', 'warning');
      return;
    }
    runParseAndImport(rawText, 'Text parsed');
  };

  return (
    <div id="tab-import" className="tab-content-panel space-y-4">
      <div
        className="p-3.5 rounded-2xl text-xs flex items-start gap-3 border"
        style={{
          background: 'var(--lg-accent-soft)',
          borderColor: 'var(--lg-accent-border)',
        }}
      >
        <i className="fa-solid fa-circle-info lg-text-accent text-sm mt-0.5 shrink-0"></i>
        <div className="lg-text-secondary leading-relaxed">
          <strong className="lg-text-primary">COR Table &amp; Smart OCR Engine:</strong> Supports
          CLSU Registration Forms &amp; standard COR PDFs — accurately pairs split schedules like{' '}
          <span className="font-mono lg-text-primary">T_/F_</span>,{' '}
          <span className="font-mono lg-text-primary">1:00-2:00/10:00-11:00</span>, and wrapped
          rooms like <span className="font-mono lg-text-primary">CLR 204_/Online_</span>.
        </div>
      </div>

      {/* Import Options */}
      <div className="lg-surface-subtle p-3.5 rounded-2xl space-y-2.5">
        <StudioToggle
          label="Replace existing schedule on import"
          description="Clears previous classes before importing your COR (prevents mixing old schedules)"
          checked={replaceExisting}
          onChange={setReplaceExisting}
        />
        <StudioToggle
          label="Auto-sync semester header from COR"
          description="Detects semester text (e.g. 2ND SEMESTER SY 2026-2027) and updates wallpaper title"
          checked={syncSemester}
          onChange={setSyncSemester}
        />
      </div>

      {/* Upload Dropzones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          className="dropzone-box relative overflow-hidden flex flex-col items-center justify-center group py-5"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer?.files?.[0];
            if (file) handlePdfUpload({ target: { files: [file], value: '' } });
          }}
        >
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 pointer-events-none"
            style={{ background: 'rgba(244, 63, 94, 0.14)', border: '1px solid rgba(244, 63, 94, 0.28)' }}
          >
            <i className="fa-solid fa-file-pdf text-xl text-rose-400"></i>
          </div>
          <span className="text-xs font-bold lg-text-primary pointer-events-none">Upload COR / PDF</span>
          <span className="text-[11px] lg-text-muted mt-0.5 pointer-events-none">
            Exact coordinate table extraction
          </span>
          <input
            type="file"
            id="pdfUpload"
            accept=".pdf,application/pdf"
            aria-label="Upload COR or PDF schedule"
            style={FULL_COVER_INPUT_STYLE}
            onClick={(e) => {
              e.target.value = '';
            }}
            onChange={handlePdfUpload}
          />
        </div>

        <div
          className="dropzone-box relative overflow-hidden flex flex-col items-center justify-center group py-5"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer?.files?.[0];
            if (file) handleImageUpload({ target: { files: [file], value: '' } });
          }}
        >
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 pointer-events-none"
            style={{ background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.28)' }}
          >
            <i className="fa-solid fa-camera text-xl text-emerald-400"></i>
          </div>
          <span className="text-xs font-bold lg-text-primary pointer-events-none">Scan Image / Photo</span>
          <span className="text-[11px] lg-text-muted mt-0.5 pointer-events-none">
            AI OCR (PNG, JPG, WEBP)
          </span>
          <input
            type="file"
            id="imgUpload"
            accept={IMAGE_ACCEPT}
            aria-label="Upload schedule image for OCR"
            style={FULL_COVER_INPUT_STYLE}
            onClick={(e) => {
              e.target.value = '';
            }}
            onChange={handleImageUpload}
          />
        </div>
      </div>

      {/* Import Success Summary */}
      {lastSummary && (
        <div
          className="px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs"
          style={{
            background: 'rgba(48, 209, 88, 0.1)',
            borderColor: 'rgba(48, 209, 88, 0.28)',
          }}
        >
          <span className="lg-text-primary font-medium flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-emerald-400"></i>
            Detected <strong>{lastSummary.subjects}</strong> subjects &rarr;{' '}
            <strong>{lastSummary.sessions}</strong> class sessions
          </span>
          {lastSummary.semester && (
            <span className="text-[10px] font-mono lg-text-secondary truncate">
              {lastSummary.semester}
            </span>
          )}
        </div>
      )}

      {/* Text Paste / Extracted Table Inspection */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="form6Input" className="text-xs font-semibold lg-text-secondary">
            Extracted / Pasted Schedule Text
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[10px] lg-text-muted font-mono hidden sm:inline">
              COR table or [Day]: [Time] [Subject] [Room]
            </span>
            {rawText && (
              <button
                type="button"
                onClick={() => {
                  setRawText('');
                  setLastSummary(null);
                }}
                className="text-[10.5px] lg-text-muted hover:text-rose-400 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <textarea
          id="form6Input"
          rows={6}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          className="lg-input font-mono text-xs"
          placeholder={`INTECH 3200 | T_/F_ | 4:00-5:00/4:00-5:00 | CLR 204_/Online_\nINTECH 3200 LAB A | M_ | 7:00-10:00 | CLR 218_\n\nOr paste raw COR / Form 6 text directly...`}
        />
        <button
          type="button"
          id="importTextBtn"
          onClick={handleTextImport}
          className="lg-btn lg-btn-glass w-full py-2.5 text-xs"
        >
          <i className="fa-solid fa-file-import lg-text-accent"></i>
          <span>Parse &amp; Import Schedule</span>
        </button>
      </div>
    </div>
  );
}
