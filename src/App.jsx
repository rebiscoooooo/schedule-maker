import React, { useState } from 'react';
import Header from './components/Header';
import ControlPanel from './components/Controls/ControlPanel';
import PhoneToolbar from './components/PhonePreview/PhoneToolbar';
import PhoneMockup from './components/PhonePreview/PhoneMockup';
import Toast from './components/Toast';
import OcrModal from './components/OcrModal';
import ExportModal from './components/ExportModal';
import ConfirmDialog from './components/ConfirmDialog';
import PatchNotesModal from './components/PatchNotesModal';

export default function App() {
  const [mobileView, setMobileView] = useState('both'); // 'both' | 'editor' | 'preview'

  return (
    <>
      {/* Subtle Apple-inspired Ambient Refractive Lighting */}
      <div className="ambient-background" aria-hidden="true">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {/* Main Responsive Studio Workspace */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <Header />

        {/* Mobile / Tablet Quick View Switcher (visible below lg breakpoint) */}
        <div className="lg:hidden mb-4">
          <div className="lg-segmented max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => setMobileView('both')}
              className={`lg-segmented-item ${mobileView === 'both' ? 'active' : ''}`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setMobileView('editor')}
              className={`lg-segmented-item ${mobileView === 'editor' ? 'active' : ''}`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setMobileView('preview')}
              className={`lg-segmented-item ${mobileView === 'preview' ? 'active' : ''}`}
            >
              Preview
            </button>
          </div>
        </div>

        {/* 2-Column Desktop Studio Layout: Editor Controls (Left) + Sticky Live Preview (Right) */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* LEFT COLUMN: Schedule & Wallpaper Studio Controls */}
          <section
            className={`lg:col-span-7 xl:col-span-7 space-y-5 order-2 lg:order-1 ${
              mobileView === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ControlPanel />
          </section>

          {/* RIGHT COLUMN: Sticky Live iPhone Preview (kept mounted offscreen in mobile Editor view so Export always works) */}
          <aside
            className={`lg:col-span-5 xl:col-span-5 flex flex-col items-center lg:sticky lg:top-6 order-1 lg:order-2 w-full ${
              mobileView === 'editor' ? 'mobile-offscreen-preview' : ''
            }`}
          >
            <PhoneToolbar />
            <PhoneMockup />
          </aside>
        </main>
      </div>

      {/* Modals & Notifications */}
      <Toast />
      <OcrModal />
      <ExportModal />
      <ConfirmDialog />
      <PatchNotesModal />
    </>
  );
}
