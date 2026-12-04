/**
 * ============================================================================
 * PATCH NOTES & RELEASE HISTORY (English Only)
 * Grounded directly in the GitHub commit history of:
 * https://github.com/rebiscoooooo/schedule-maker
 * ============================================================================
 */

export const GITHUB_REPO_URL = 'https://github.com/rebiscoooooo/schedule-maker';

export const CURRENT_VERSION = 'v3.0.0';

export const PATCH_NOTES = [
  {
    version: 'v3.0.0',
    tag: 'New Version',
    isLatest: true,
    date: 'December 2026',
    title: 'Liquid Glass Studio & Accurate COR Smart Import',
    summary:
      'Complete Apple-inspired Liquid Glass redesign with an 8-category Wallpaper Studio, 26 themes, Custom Theme Builder, interactive preview editing, multi-format export preview, and 100% accurate COR PDF table parsing.',
    commits: [],
    changes: [
      {
        type: 'New',
        text: 'Redesigned the entire interface using an Apple-inspired Liquid Glass design system with translucent surfaces, specular highlights, refined typography, and Dark & Light appearances.',
      },
      {
        type: 'New',
        text: 'Launched the 8-category Wallpaper Studio (Themes, Background, Liquid Glass, Cards, Typography, Layout, Effects, General) with collapsible sections, Undo/Redo, saved presets, and per-setting resets.',
      },
      {
        type: 'New',
        text: 'Expanded built-in themes from 14 to 26 (adding iOS Liquid Glass, iOS Crystal, Vision Spatial, macOS Sequoia, Minimalist AMOLED, Arctic Frost, and more) plus a persistent Custom Theme Builder.',
      },
      {
        type: 'New',
        text: 'Added solid & custom linear/radial gradients, optical tone sliders (brightness, contrast, saturation, blur, opacity), overlays, vignette, film grain, 6 card glass styles, per-day card colors, curated font pairings, and draggable custom text elements.',
      },
      {
        type: 'New',
        text: 'Added an Export Studio Preview modal supporting exact 1080×2412 exports in High-Quality PNG, Standard PNG, High-Quality JPEG, and Standard JPEG with live file size estimates.',
      },
      {
        type: 'Improved',
        text: 'Upgraded PDF & OCR Smart Import with coordinate-aware table extraction to accurately pair slash-separated days/times/rooms (e.g., T_/F_, 1:00-2:00/10:00-11:00, CLR 204_/Online_), merge wrapped cells, ignore watermarks, deduplicate entries, and auto-sync the semester header.',
      },
      {
        type: 'Improved',
        text: 'Added direct drag-and-drop inside the live phone preview for the schedule header, cards position, custom text overlays, and background photos, along with responsive Split/Editor/Preview mobile navigation.',
      },
    ],
  },
  {
    version: 'v2.2.0',
    tag: 'Previous Version',
    isLatest: false,
    date: 'November 8, 2026',
    title: 'True WYSIWYG Native HD Wallpaper Export',
    summary:
      'Overhauled the wallpaper export pipeline so downloaded 1080×2412 wallpapers match the live phone preview accurately.',
    commits: [
      { hash: '7133658', message: 'fixed the design of exported wallpaper' },
      { hash: 'ad68766', message: 'fixed some design' },
    ],
    changes: [
      {
        type: 'Improved',
        text: 'Implemented a native browser SVG foreignObject export engine with embedded stylesheets and web fonts for crisp 1080×2412 pixel-accurate exports, backed by a calibrated html2canvas fallback.',
      },
      {
        type: 'Fixed',
        text: 'Adjusted semester subtitle spacing beneath the cursive Schedule header to prevent text overlap in both the live mockup and downloaded wallpaper.',
      },
    ],
  },
  {
    version: 'v2.0.0',
    tag: 'Previous Version',
    isLatest: false,
    date: 'November 8, 2026',
    title: 'Pure React 19 & Vite Architecture Migration',
    summary:
      'Migrated the entire standalone HTML/CSS/JS application into a modular React and Vite project.',
    commits: [{ hash: '0187c70', message: 'fixed some' }],
    changes: [
      {
        type: 'New',
        text: 'Rebuilt the project in React 19 and Vite with modular components for Controls, PhonePreview, Toast notifications, OCR progress modal, and centralized ScheduleContext state management.',
      },
      {
        type: 'Improved',
        text: 'Removed legacy standalone HTML/CSS/JS files and added global scrollbar suppression for a cleaner app-like presentation.',
      },
    ],
  },
  {
    version: 'v1.5.0',
    tag: 'Previous Version',
    isLatest: false,
    date: 'November 6, 2026',
    title: 'Glassmorphism Pro, Custom Photo Backgrounds & Smart Import',
    summary:
      'Major feature expansion adding 14 color themes, custom background photos, card glass controls, PDF/OCR scanning, and clipboard export.',
    commits: [{ hash: 'd1a0b95', message: 'added some features' }],
    changes: [
      {
        type: 'New',
        text: 'Added 14 aesthetic wallpaper themes alongside custom photo background uploads with zoom, drag-to-pan positioning, depth blur, and tint color overlays.',
      },
      {
        type: 'New',
        text: 'Introduced Smart Import powered by PDF.js and Tesseract.js OCR for parsing Registration Forms, enrollment PDFs, and schedule photos.',
      },
      {
        type: 'New',
        text: 'Added card glassmorphism opacity/blur sliders, border glow presets, editable header text, preview scale controls (75%, 85%, 100%), lock screen clock overlay preview, and clipboard copy.',
      },
    ],
  },
  {
    version: 'v1.0.0',
    tag: 'Initial Release',
    isLatest: false,
    date: 'June 6–8, 2026',
    title: 'Initial Glassmorphism Lock Screen Schedule Maker',
    summary:
      'First public release featuring the glassmorphism smartphone schedule generator and downloadable lock screen image export.',
    commits: [
      { hash: '6b2f007', message: 'Update README with project details and author' },
      { hash: 'da83959', message: 'Change download filename for schedule image' },
      { hash: 'f279f17', message: "Update heading to 'Downloadable Schedule Maker'" },
      { hash: 'd80468a', message: 'Improve author information display in index.html' },
      { hash: 'fd7eb47', message: 'Update index.html' },
      { hash: 'd8bc765', message: 'Update title and improve export button text' },
      { hash: '635ec12', message: 'Refactor CSS and HTML for clarity and responsiveness' },
      { hash: 'de384d0', message: 'Refine styles and update export wallpaper functionality' },
      { hash: '40f193a', message: 'Add index.html for Sleek Glassmorphism Schedule' },
      { hash: '0358c71', message: 'Initial commit' },
    ],
    changes: [
      {
        type: 'New',
        text: 'Launched the Lock Screen Schedule Maker with manual class scheduling, grouped daily cards, and downloadable lock screen wallpaper export.',
      },
      {
        type: 'Improved',
        text: 'Refactored HTML and CSS for clarity and responsiveness, refined export button labels and output filename (schedule.png), and updated project documentation.',
      },
    ],
  },
];
