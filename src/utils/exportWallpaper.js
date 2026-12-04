/**
 * ============================================================================
 * LOCK SCREEN SCHEDULE MAKER - HD WALLPAPER EXPORT MODULE
 * React 19 Liquid Glass Studio (src/utils/exportWallpaper.js)
 *
 * True 100% WYSIWYG 1080x2412 Cross-Browser Renderer:
 *   1) Exact 1080x2412 Background Stack Composer (Custom Photo cover/zoom/pan/
 *      box-clip/filters, Theme/Gradient/Solid, Overlay Veil, Vignette, Film
 *      Grain with overlay blend, and Decorative Layers) — works even when
 *      Canvas ctx.filter is unsupported (older iOS Safari / mobile WebViews).
 *   2) Real Retina Liquid Glass Backdrop-Blur & Shadow Compositor — renders
 *      authentic frosted backdrop blur behind every DayCard and glass pill on
 *      ALL browsers (Desktop Chrome, Firefox, Safari, iOS, Android, WebViews).
 *   3) Lightweight Transparent Foreground Renderer:
 *      - Engine 1 (Chromium / untainted Firefox): Native SVG <foreignObject>
 *        with zero embedded photos, fetch timeouts, taint check & coverage guard.
 *      - Engine 2 (iOS / Safari / WebViews / automatic fallback): Calibrated
 *        1:1 offscreen html2canvas (allowTaint: false, mask-bug-free).
 *   4) Universal Save / Download Delivery: Web Share Files API (iPhone Photos
 *      & mobile), Blob ObjectURL download with DataURL-to-Blob fallback, and
 *      Long-Press / Open-Full-Image Save Sheet for restricted browsers.
 * ============================================================================
 */

import html2canvas from 'html2canvas';
import confetti from 'canvas-confetti';
import { HD_WALLPAPER_CONFIG } from '../constants/config';
import { fitCardsToBody } from './fitCards';
import { computeOverlayBackground, hexToRgba } from './styleEngine';

export const EXPORT_FORMATS = [
  {
    id: 'png-hq',
    label: 'High-Quality PNG',
    shortLabel: 'PNG HQ',
    mime: 'image/png',
    quality: 1.0,
    ext: 'png',
    description: 'Lossless 1080×2412 crisp text & full glass detail',
  },
  {
    id: 'png-std',
    label: 'Standard PNG',
    shortLabel: 'PNG Std',
    mime: 'image/png',
    quality: 0.9,
    ext: 'png',
    quantize: true,
    description: '1080×2412 optimized PNG with smaller file size',
  },
  {
    id: 'jpeg-hq',
    label: 'High-Quality JPEG',
    shortLabel: 'JPEG HQ',
    mime: 'image/jpeg',
    quality: 0.96,
    ext: 'jpg',
    description: '1080×2412 near-lossless JPEG ideal for photo wallpapers',
  },
  {
    id: 'jpeg-std',
    label: 'Standard JPEG',
    shortLabel: 'JPEG Std',
    mime: 'image/jpeg',
    quality: 0.82,
    ext: 'jpg',
    description: '1080×2412 compact JPEG for quick sharing',
  },
];

// ============================================================================
// DEVICE & BROWSER ENVIRONMENT DETECTION
// ============================================================================

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function isSafariBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua) || isIOSDevice();
}

export function isInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|FBIOS|Orca-Android|Instagram|Messenger|Line\/|MicroMessenger|Twitter|TikTok|BytedanceWebview|Musical_ly|Snapchat|Viber|Telegram|Discord|Reddit|; wv\)/i.test(
    ua
  );
}

export function isRestrictedMobileBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /MiuiBrowser|UCBrowser|Opera Mini|SamsungBrowser\/[1-9]\./i.test(ua);
}

export function needsSaveSheetFlow() {
  return isIOSDevice() || isInAppBrowser() || isRestrictedMobileBrowser();
}

export function supportsNativeFileShare(mime = 'image/png') {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  if (typeof File === 'undefined') return false;
  try {
    if (typeof navigator.canShare === 'function') {
      const testFile = new File([''], 'test.png', { type: mime });
      return navigator.canShare({ files: [testFile] });
    }
    return isIOSDevice();
  } catch {
    return false;
  }
}

// ============================================================================
// RESOURCE INLINING, FETCH TIMEOUT & BLOB HELPERS
// ============================================================================

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl, fallbackMime = 'image/png') {
  try {
    const parts = dataUrl.split(',');
    const header = parts[0] || '';
    const base64 = parts[1] || '';
    const mimeMatch = header.match(/data:([^;]+);/i);
    const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

async function urlToDataURL(url) {
  if (!url || url.startsWith('data:')) return url;
  if (url.startsWith('blob:')) {
    try {
      const res = await fetchWithTimeout(url, {}, 4000);
      const blob = await res.blob();
      return await blobToDataURL(blob);
    } catch {
      return url;
    }
  }
  try {
    const res = await fetchWithTimeout(url, { mode: 'cors', credentials: 'omit' }, 4500);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await blobToDataURL(blob);
  } catch {
    return url;
  }
}

async function inlineCssUrls(cssText, baseUrl) {
  const urlRegex = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  const matches = [...cssText.matchAll(urlRegex)];
  if (matches.length === 0) return cssText;

  let result = cssText;
  const replacements = new Map();

  await Promise.all(
    matches.map(async (match) => {
      const fullMatch = match[0];
      const rawUrl = match[2].trim();
      if (rawUrl.startsWith('data:') || rawUrl.startsWith('#') || replacements.has(fullMatch)) {
        return;
      }
      try {
        const resolvedUrl = baseUrl ? new URL(rawUrl, baseUrl).href : rawUrl;
        const dataUrl = await urlToDataURL(resolvedUrl);
        replacements.set(fullMatch, `url("${dataUrl}")`);
      } catch {
        // Keep original URL if resolution fails
      }
    })
  );

  for (const [original, inlined] of replacements.entries()) {
    result = result.split(original).join(inlined);
  }

  return result;
}

const cachedRemoteCssText = new Map();
const cachedFontDataUrls = new Map();

function collectUsedFontFamilies(rootEl) {
  const used = new Set();
  const nodes = [rootEl, ...rootEl.querySelectorAll('*')];
  for (const el of nodes) {
    const ff = window.getComputedStyle(el).fontFamily;
    if (!ff) continue;
    ff.split(',').forEach((part) => {
      const clean = part.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
      if (clean) used.add(clean);
    });
  }
  return used;
}

async function inlineRelevantFontFaces(rawCss, baseUrl, usedFamilies) {
  const blockRegex = /@font-face\s*\{[^}]*\}/gi;
  const blocks = rawCss.match(blockRegex);
  if (!blocks) return await inlineCssUrls(rawCss, baseUrl);

  const keptBlocks = [];
  for (const block of blocks) {
    const famMatch = block.match(/font-family\s*:\s*['"]?([^'";]+)['"]?/i);
    if (!famMatch) continue;
    const famName = famMatch[1].trim().toLowerCase();
    if (!usedFamilies.has(famName)) continue;

    const rangeMatch = block.match(/unicode-range\s*:\s*([^;]+)/i);
    if (rangeMatch) {
      const range = rangeMatch[1].toUpperCase();
      const isBasicLatin =
        range.includes('U+0000-00FF') || range.includes('U+0020') || range.includes('U+0100');
      if (!isBasicLatin) continue;
    }
    keptBlocks.push(block);
  }

  const inlinedBlocks = await Promise.all(
    keptBlocks.map(async (block) => {
      const urlRegex = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
      const matches = [...block.matchAll(urlRegex)];
      let updated = block;
      for (const m of matches) {
        const rawUrl = m[2].trim();
        if (rawUrl.startsWith('data:')) continue;
        try {
          const resolved = baseUrl ? new URL(rawUrl, baseUrl).href : rawUrl;
          let dataUrl = cachedFontDataUrls.get(resolved);
          if (!dataUrl) {
            dataUrl = await urlToDataURL(resolved);
            if (dataUrl && dataUrl.startsWith('data:')) {
              cachedFontDataUrls.set(resolved, dataUrl);
            }
          }
          updated = updated.split(m[0]).join(`url("${dataUrl}")`);
        } catch {
          // Ignore single font fetch failure
        }
      }
      return updated;
    })
  );

  return inlinedBlocks.join('\n');
}

async function getEmbeddedStylesheets(originalArea, { includeFonts = true } = {}) {
  const usedFamilies = includeFonts ? collectUsedFontFamilies(originalArea) : new Set();
  const hasFontAwesomeIcon =
    includeFonts &&
    Array.from(originalArea.querySelectorAll('i[class*="fa-"]')).some(
      (el) => !el.closest('[data-export-ignore="true"]')
    );
  const cssChunks = [];
  const styleNodes = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'));

  for (const node of styleNodes) {
    if (node.tagName === 'LINK' && node.href) {
      const hrefLower = node.href.toLowerCase();
      const isFontAwesome = hrefLower.includes('font-awesome') || hrefLower.includes('fontawesome');
      const isGoogleFonts = hrefLower.includes('fonts.googleapis.com');
      if (isFontAwesome && !hasFontAwesomeIcon) continue;
      if (isGoogleFonts && !includeFonts) continue;

      try {
        let rawCss = cachedRemoteCssText.get(node.href);
        if (!rawCss) {
          const res = await fetchWithTimeout(node.href, { mode: 'cors' }, 4500);
          if (res.ok) {
            rawCss = await res.text();
            cachedRemoteCssText.set(node.href, rawCss);
          }
        }
        if (rawCss) {
          if (isGoogleFonts) {
            cssChunks.push(await inlineRelevantFontFaces(rawCss, node.href, usedFamilies));
          } else {
            cssChunks.push(await inlineCssUrls(rawCss, node.href));
          }
          continue;
        }
      } catch {
        // Fallback below
      }
    }

    if (node.sheet) {
      try {
        const rules = Array.from(node.sheet.cssRules || []);
        const rawCss = rules.map((r) => r.cssText).join('\n');
        cssChunks.push(await inlineCssUrls(rawCss, node.href || document.baseURI));
      } catch {
        if (node.tagName === 'STYLE' && node.textContent) cssChunks.push(node.textContent);
      }
    } else if (node.tagName === 'STYLE' && node.textContent) {
      cssChunks.push(node.textContent);
    }
  }

  return cssChunks.join('\n').replace(/\]\]>/g, ']]]]><![CDATA[>');
}

async function prepareClonedTree(originalRoot, clonedRoot) {
  clonedRoot.querySelectorAll('[data-export-ignore="true"]').forEach((el) => el.remove());

  const cloneElements = [clonedRoot, ...clonedRoot.querySelectorAll('*')];
  const tasks = [];

  for (const cloneEl of cloneElements) {
    if (!cloneEl) continue;

    if (cloneEl.classList?.contains('custom-wallpaper-element')) {
      cloneEl.style.outline = 'none';
      cloneEl.style.cursor = 'default';
    }

    if (cloneEl.style && cloneEl.style.backgroundImage) {
      const bg = cloneEl.style.backgroundImage;
      if (bg.includes('url(') && !bg.includes('data:')) {
        tasks.push(
          inlineCssUrls(bg, document.baseURI).then((inlined) => {
            cloneEl.style.backgroundImage = inlined;
          })
        );
      }
    }

    if (cloneEl.tagName === 'IMG' && cloneEl.src && !cloneEl.src.startsWith('data:')) {
      tasks.push(
        urlToDataURL(cloneEl.src).then((dataUrl) => {
          cloneEl.src = dataUrl;
        })
      );
    }
  }

  const origCanvases = originalRoot.querySelectorAll('canvas');
  const cloneCanvases = clonedRoot.querySelectorAll('canvas');
  for (let i = 0; i < Math.min(origCanvases.length, cloneCanvases.length); i++) {
    try {
      const ctx = cloneCanvases[i].getContext('2d');
      if (ctx) ctx.drawImage(origCanvases[i], 0, 0);
    } catch {
      // Ignore
    }
  }

  await Promise.all(tasks);
}

function getRootCssVariablesText() {
  const vars = [];
  const collectVars = (el) => {
    if (!el) return;
    const computed = window.getComputedStyle(el);
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--')) {
        vars.push(`${prop}: ${computed.getPropertyValue(prop)};`);
      }
    }
  };
  collectVars(document.documentElement);
  collectVars(document.body);
  return vars.join(' ');
}

// ============================================================================
// CANVAS 2D GRAPHICS, FILTER & LIQUID GLASS BLUR PRIMITIVES
// ============================================================================

let cachedCanvasFilterSupport = null;

function supportsCanvasFilter() {
  if (cachedCanvasFilterSupport !== null) return cachedCanvasFilterSupport;
  try {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx || !('filter' in ctx)) {
      cachedCanvasFilterSupport = false;
      return false;
    }
    ctx.fillStyle = '#ff0000';
    ctx.filter = 'brightness(0%)';
    ctx.fillRect(0, 0, 4, 4);
    const p = ctx.getImageData(2, 2, 1, 1).data;
    c.width = 0;
    c.height = 0;
    cachedCanvasFilterSupport = p[0] < 10 && p[3] > 200;
    return cachedCanvasFilterSupport;
  } catch {
    cachedCanvasFilterSupport = false;
    return false;
  }
}

function traceRoundedRect(ctx, x, y, w, h, radius) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function releaseCanvas(canvas) {
  if (!canvas) return;
  try {
    canvas.width = 0;
    canvas.height = 0;
  } catch {
    // Ignore
  }
}

/**
 * Pure-JS pixel brightness/contrast/saturation adjustment matching CSS Filter Effects Level 1.
 * Used automatically on older iOS Safari / WebViews where ctx.filter is ignored.
 */
function applyPixelColorAdjust(canvas, brightnessPct = 100, contrastPct = 100, saturationPct = 100) {
  if (brightnessPct === 100 && contrastPct === 100 && saturationPct === 100) return;
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    const b = brightnessPct / 100;
    const c = contrastPct / 100;
    const s = saturationPct / 100;
    const cOffset = 128 * (1 - c);

    // Rec. 709 luminance weights matching CSS saturate()
    const sr = 0.2126 * (1 - s);
    const sg = 0.7152 * (1 - s);
    const sb = 0.0722 * (1 - s);

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i] * b;
      let g = d[i + 1] * b;
      let bl = d[i + 2] * b;

      if (c !== 1) {
        r = r * c + cOffset;
        g = g * c + cOffset;
        bl = bl * c + cOffset;
      }

      if (s !== 1) {
        const nr = (sr + s) * r + sg * g + sb * bl;
        const ng = sr * r + (sg + s) * g + sb * bl;
        const nb = sr * r + sg * g + (sb + s) * bl;
        r = nr;
        g = ng;
        bl = nb;
      }

      d[i] = r < 0 ? 0 : r > 255 ? 255 : r;
      d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      d[i + 2] = bl < 0 ? 0 : bl > 255 ? 255 : bl;
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Ignore if canvas cannot be read
  }
}

/**
 * Create a filtered & edge-clamped blurred copy of a canvas.
 * Produces authentic Apple Liquid Glass backdrop blur on ALL browsers (even without ctx.filter).
 */
function createFilteredCanvas(
  sourceCanvas,
  { blurPx = 0, brightnessPct = 100, contrastPct = 100, saturationPct = 100 } = {}
) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const needsFilter =
    blurPx > 0 || brightnessPct !== 100 || contrastPct !== 100 || saturationPct !== 100;

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';

  if (!needsFilter) {
    oCtx.drawImage(sourceCanvas, 0, 0);
    return out;
  }

  if (supportsCanvasFilter()) {
    const parts = [];
    if (blurPx > 0) parts.push(`blur(${blurPx}px)`);
    if (brightnessPct !== 100) parts.push(`brightness(${brightnessPct}%)`);
    if (contrastPct !== 100) parts.push(`contrast(${contrastPct}%)`);
    if (saturationPct !== 100) parts.push(`saturate(${saturationPct}%)`);

    if (blurPx > 0) {
      // Pad with edge-extended border so canvas blur never darkens screen edges (matches CSS backdrop-filter)
      const pad = Math.min(96, Math.ceil(blurPx * 1.35));
      const padded = document.createElement('canvas');
      padded.width = w + pad * 2;
      padded.height = h + pad * 2;
      const pCtx = padded.getContext('2d');

      // Stretch edge pixels into the margin cleanly
      pCtx.drawImage(sourceCanvas, 0, 0, w, h, 0, 0, padded.width, padded.height);
      pCtx.drawImage(sourceCanvas, pad, pad);

      const blurredPadded = document.createElement('canvas');
      blurredPadded.width = padded.width;
      blurredPadded.height = padded.height;
      const bCtx = blurredPadded.getContext('2d');
      bCtx.filter = parts.join(' ');
      bCtx.drawImage(padded, 0, 0);

      oCtx.drawImage(blurredPadded, pad, pad, w, h, 0, 0, w, h);
      releaseCanvas(padded);
      releaseCanvas(blurredPadded);
      return out;
    }

    oCtx.filter = parts.join(' ');
    oCtx.drawImage(sourceCanvas, 0, 0);
    return out;
  }

  // Fallback path for browsers ignoring ctx.filter (older iOS Safari / WebViews):
  // Multi-step bilinear downscale + color matrix + smooth upscale creates soft frosted blur in <15ms
  if (blurPx > 0) {
    const factor = Math.max(2, Math.min(24, Math.round(blurPx / 2.2)));
    const step1 = document.createElement('canvas');
    step1.width = Math.max(24, Math.round(w / Math.sqrt(factor)));
    step1.height = Math.max(48, Math.round(h / Math.sqrt(factor)));
    const s1Ctx = step1.getContext('2d');
    s1Ctx.imageSmoothingEnabled = true;
    s1Ctx.imageSmoothingQuality = 'high';
    s1Ctx.drawImage(sourceCanvas, 0, 0, step1.width, step1.height);

    const step2 = document.createElement('canvas');
    step2.width = Math.max(16, Math.round(w / factor));
    step2.height = Math.max(32, Math.round(h / factor));
    const s2Ctx = step2.getContext('2d');
    s2Ctx.imageSmoothingEnabled = true;
    s2Ctx.imageSmoothingQuality = 'high';
    s2Ctx.drawImage(step1, 0, 0, step2.width, step2.height);

    applyPixelColorAdjust(step2, brightnessPct, contrastPct, saturationPct);

    // Upscale back through intermediate buffer for buttery Gaussian-like smoothness
    s1Ctx.clearRect(0, 0, step1.width, step1.height);
    s1Ctx.drawImage(step2, 0, 0, step1.width, step1.height);
    oCtx.drawImage(step1, 0, 0, w, h);

    releaseCanvas(step1);
    releaseCanvas(step2);
    return out;
  }

  oCtx.drawImage(sourceCanvas, 0, 0);
  applyPixelColorAdjust(out, brightnessPct, contrastPct, saturationPct);
  return out;
}

/**
 * Draw authentic fine film grain texture using overlay composite (matches .wallpaper-noise)
 */
function drawFilmGrain(ctx, width, height, noiseStrength) {
  if (noiseStrength <= 0) return;
  try {
    const tile = document.createElement('canvas');
    tile.width = 180;
    tile.height = 180;
    const tCtx = tile.getContext('2d');
    const imgData = tCtx.createImageData(180, 180);
    const data = imgData.data;
    // Deterministic fast PRNG so noise looks crisp & consistent across exports
    let seed = 13379;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    tCtx.putImageData(imgData, 0, 0);

    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = Math.max(0, Math.min(1, noiseStrength));
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    releaseCanvas(tile);
  } catch {
    // Ignore film grain failures
  }
}

/**
 * Draw full-canvas decorative effects (ambient-stars / corner-frame) at 1080x2412
 */
function drawDecorativeLayer(ctx, appSettings, width, height, scaleFactor) {
  const mode = appSettings?.decorativeElement;
  const color = appSettings?.headerTextColor || '#ffffff';

  if (mode === 'ambient-stars') {
    const dots = [
      { top: 0.14, left: 0.16, s: 3, o: 0.55 },
      { top: 0.2, left: 0.84, s: 2.5, o: 0.45 },
      { top: 0.31, left: 0.1, s: 2, o: 0.35 },
      { top: 0.28, left: 0.9, s: 3, o: 0.5 },
      { top: 0.76, left: 0.14, s: 2.5, o: 0.4 },
      { top: 0.86, left: 0.82, s: 3, o: 0.45 },
    ];
    ctx.save();
    for (const dot of dots) {
      const r = (dot.s * scaleFactor) / 2;
      const cx = dot.left * width + r;
      const cy = dot.top * height + r;
      ctx.globalAlpha = dot.o;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8 * scaleFactor;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (mode === 'corner-frame') {
    const inset = 14 * scaleFactor;
    const radius = 26 * scaleFactor;
    ctx.save();
    ctx.strokeStyle = hexToRgba(color, 0.16, [255, 255, 255]);
    ctx.lineWidth = 1 * scaleFactor;
    ctx.beginPath();
    traceRoundedRect(ctx, inset, inset, width - inset * 2, height - inset * 2, radius);
    ctx.stroke();
    ctx.restore();
  }
}

// ============================================================================
// STEP 1: EXACT 1080x2412 BACKGROUND STACK COMPOSER
// ============================================================================

async function loadImageSafe(src, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Image load timeout'));
      }
    }, timeoutMs);

    const done = (ok, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (ok) resolve(val);
      else reject(val);
    };

    img.onload = async () => {
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
      done(true, img);
    };
    img.onerror = () => done(false, new Error('Failed to load image'));
    img.src = src;
  });
}

/**
 * Render custom uploaded photo at exact 1080x2412 matching CSS:
 *   background-size: cover + background-position: posX% posY% + transform: scale(photoScale)
 *   + clip to scaled box (so zoom < 100% matches preview!) + optical blur/brightness/contrast/sat.
 */
async function renderCustomPhotoCanvas(appSettings, targetWidth, targetHeight, scaleFactor) {
  const img = await loadImageSafe(appSettings.customBg);
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = targetWidth;
  rawCanvas.height = targetHeight;
  const ctx = rawCanvas.getContext('2d');

  const photoScale = (appSettings.customBgScale || 100) / 100;
  const posX = (appSettings.customBgPosX ?? 50) / 100;
  const posY = (appSettings.customBgPosY ?? 50) / 100;

  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  const imgRatio = imgW / imgH;
  const canvasRatio = targetWidth / targetHeight;

  let baseDrawW;
  let baseDrawH;
  if (imgRatio > canvasRatio) {
    baseDrawH = targetHeight;
    baseDrawW = targetHeight * imgRatio;
  } else {
    baseDrawW = targetWidth;
    baseDrawH = targetWidth / imgRatio;
  }

  const offsetX = (targetWidth - baseDrawW) * posX;
  const offsetY = (targetHeight - baseDrawH) * posY;

  ctx.save();
  ctx.translate(targetWidth / 2, targetHeight / 2);
  ctx.scale(photoScale, photoScale);
  ctx.translate(-targetWidth / 2, -targetHeight / 2);
  // Clip to the element box before drawing so zooming OUT (< 100%) matches CSS preview verbatim!
  ctx.beginPath();
  ctx.rect(0, 0, targetWidth, targetHeight);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, baseDrawW, baseDrawH);
  ctx.restore();

  const blurPx = (appSettings.customBgBlur ?? 0) * scaleFactor;
  const brightnessPct = appSettings.bgBrightness ?? 100;
  const contrastPct = appSettings.bgContrast ?? 100;
  const saturationPct = appSettings.bgSaturation ?? 100;

  if (blurPx > 0 || brightnessPct !== 100 || contrastPct !== 100 || saturationPct !== 100) {
    const filtered = createFilteredCanvas(rawCanvas, {
      blurPx,
      brightnessPct,
      contrastPct,
      saturationPct,
    });
    releaseCanvas(rawCanvas);
    return filtered;
  }

  return rawCanvas;
}

/**
 * Render non-photo base layer (Theme CSS multi-gradients / Custom Gradient / Solid) to 1080x2412
 */
async function renderNonPhotoBaseCanvas(
  originalArea,
  appSettings,
  baseWidth,
  baseHeight,
  targetWidth,
  targetHeight,
  scaleFactor,
  fallbackBgColor,
  preferNativeSvg
) {
  const bgMode = appSettings?.bgMode || 'theme';
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = targetWidth;
  rawCanvas.height = targetHeight;
  const ctx = rawCanvas.getContext('2d');

  if (bgMode === 'solid') {
    ctx.fillStyle = appSettings.bgSolidColor || '#090d16';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  } else {
    const baseEl = originalArea.querySelector('.wallpaper-base-layer');
    let rendered = false;

    if (baseEl && preferNativeSvg) {
      try {
        const bgStyleCss = await getEmbeddedStylesheets(originalArea, { includeFonts: false });
        const clonedBase = baseEl.cloneNode(false);
        clonedBase.style.cssText = `${baseEl.style.cssText}; position:absolute; inset:0; width:${baseWidth}px; height:${baseHeight}px; opacity:1; filter:none;`;

        const shell = document.createElement('div');
        shell.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
        shell.style.cssText = `position:relative; width:${baseWidth}px; height:${baseHeight}px; margin:0; padding:0; overflow:hidden; background:${fallbackBgColor};`;
        shell.appendChild(clonedBase);

        const serialized = new XMLSerializer().serializeToString(shell);
        const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${targetWidth}" height="${targetHeight}" viewBox="0 0 ${baseWidth} ${baseHeight}">
          <defs><style type="text/css"><![CDATA[${bgStyleCss}]]></style></defs>
          <foreignObject x="0" y="0" width="${baseWidth}" height="${baseHeight}">${serialized}</foreignObject>
        </svg>`;
        const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
        const img = await loadImageSafe(svgUrl, 8000);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        // Verify untainted
        ctx.getImageData(0, 0, 1, 1);
        rendered = true;
      } catch {
        rendered = false;
      }
    }

    if (!rendered && baseEl) {
      const host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText = `position:fixed; left:-4000px; top:0; width:${baseWidth}px; height:${baseHeight}px; overflow:hidden; pointer-events:none; z-index:-1;`;
      const clonedBase = baseEl.cloneNode(false);
      clonedBase.style.position = 'absolute';
      clonedBase.style.inset = '0';
      clonedBase.style.width = `${baseWidth}px`;
      clonedBase.style.height = `${baseHeight}px`;
      clonedBase.style.opacity = '1';
      clonedBase.style.filter = 'none';
      host.appendChild(clonedBase);
      document.body.appendChild(host);
      try {
        const captured = await html2canvas(host, {
          width: baseWidth,
          height: baseHeight,
          scale: scaleFactor,
          x: 0,
          y: 0,
          scrollX: 0,
          scrollY: 0,
          windowWidth: baseWidth,
          windowHeight: baseHeight,
          backgroundColor: fallbackBgColor,
          allowTaint: false,
          useCORS: true,
          logging: false,
        });
        ctx.drawImage(captured, 0, 0, targetWidth, targetHeight);
        releaseCanvas(captured);
        rendered = true;
      } finally {
        document.body.removeChild(host);
      }
    }

    if (!rendered) {
      ctx.fillStyle = fallbackBgColor;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }
  }

  const blurPx = (appSettings.customBgBlur ?? 0) * scaleFactor;
  const brightnessPct = appSettings.bgBrightness ?? 100;
  const contrastPct = appSettings.bgContrast ?? 100;
  const saturationPct = appSettings.bgSaturation ?? 100;

  if (blurPx > 0 || brightnessPct !== 100 || contrastPct !== 100 || saturationPct !== 100) {
    const filtered = createFilteredCanvas(rawCanvas, {
      blurPx,
      brightnessPct,
      contrastPct,
      saturationPct,
    });
    releaseCanvas(rawCanvas);
    return filtered;
  }

  return rawCanvas;
}

/**
 * Build complete 1080x2412 Background Stack Canvas (Base/Photo + Overlay + Vignette + Film Grain + Decor)
 */
async function buildBackgroundStackCanvas(
  originalArea,
  appSettings,
  baseWidth,
  baseHeight,
  targetWidth,
  targetHeight,
  scaleFactor,
  fallbackBgColor,
  preferNativeSvg
) {
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = targetWidth;
  bgCanvas.height = targetHeight;
  const ctx = bgCanvas.getContext('2d');

  // #wallpaper-area root base fill
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  const bgMode = appSettings?.bgMode || (appSettings?.customBg ? 'photo' : 'theme');
  const showCustomPhoto = bgMode === 'photo' && Boolean(appSettings?.customBg);
  const bgOpacity = Math.max(0, Math.min(1, (appSettings?.bgOpacity ?? 100) / 100));

  let sourceLayer = null;
  if (showCustomPhoto) {
    try {
      sourceLayer = await renderCustomPhotoCanvas(appSettings, targetWidth, targetHeight, scaleFactor);
    } catch (err) {
      console.warn('Photo canvas render error, falling back to theme base:', err);
    }
  }
  if (!sourceLayer) {
    sourceLayer = await renderNonPhotoBaseCanvas(
      originalArea,
      appSettings,
      baseWidth,
      baseHeight,
      targetWidth,
      targetHeight,
      scaleFactor,
      fallbackBgColor,
      preferNativeSvg
    );
  }

  ctx.save();
  ctx.globalAlpha = bgOpacity;
  ctx.drawImage(sourceLayer, 0, 0, targetWidth, targetHeight);
  ctx.restore();
  releaseCanvas(sourceLayer);

  // Layer 1A: Color Overlay Veil
  const overlayBg = computeOverlayBackground(appSettings);
  if (overlayBg) {
    ctx.fillStyle = overlayBg;
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  // Layer 1B: Elliptical Background Vignette (exact CSS radial-gradient(ellipse at center) parity)
  const vignetteStrength = (appSettings?.bgVignette ?? 0) / 100;
  if (vignetteStrength > 0) {
    const innerStop = Math.max(0, Math.min(1, Math.round(58 - vignetteStrength * 28) / 100));
    ctx.save();
    ctx.translate(targetWidth / 2, targetHeight / 2);
    ctx.scale(targetWidth / 2, targetHeight / 2);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(innerStop, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, `rgba(0, 0, 0, ${(vignetteStrength * 0.85).toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Layer 1C: Fine Film Grain / Noise Texture
  const noiseStrength = (appSettings?.bgNoise ?? 0) / 100;
  if (noiseStrength > 0) {
    drawFilmGrain(ctx, targetWidth, targetHeight, noiseStrength);
  }

  // Layer 2: Full-Canvas Decorative Effects
  drawDecorativeLayer(ctx, appSettings, targetWidth, targetHeight, scaleFactor);

  return bgCanvas;
}

// ============================================================================
// STEP 2: REAL LIQUID GLASS FROSTED BACKDROP + CLEAN OUTER SHADOW COMPOSITOR
// ============================================================================

const LEGACY_GLOW_COLORS = {
  'glow-cyan': 'rgba(56, 189, 248, 0.28)',
  'glow-violet': 'rgba(192, 132, 252, 0.28)',
  'glow-emerald': 'rgba(52, 211, 153, 0.28)',
  'glow-rose': 'rgba(251, 113, 133, 0.28)',
  'glow-gold': 'rgba(245, 158, 11, 0.28)',
  'glow-crystal': 'rgba(255, 255, 255, 0.26)',
};

function measureGlassSurfaces(clonedArea, scaleFactor) {
  const rootRect = clonedArea.getBoundingClientRect();
  const cards = [];
  const pills = [];

  clonedArea.querySelectorAll('.day-card').forEach((card) => {
    const rect = card.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const computed = window.getComputedStyle(card);
    const visualScale = card.offsetWidth > 0 ? rect.width / card.offsetWidth : 1;
    const rawRadius = parseFloat(computed.borderRadius) || 18;
    const glowKey = Object.keys(LEGACY_GLOW_COLORS).find((cls) => card.classList.contains(cls)) || null;

    cards.push({
      x: (rect.left - rootRect.left) * scaleFactor,
      y: (rect.top - rootRect.top) * scaleFactor,
      w: rect.width * scaleFactor,
      h: rect.height * scaleFactor,
      r: rawRadius * visualScale * scaleFactor,
      glowKey,
    });
  });

  clonedArea.querySelectorAll('[data-backdrop-blur]').forEach((el) => {
    const blur = parseFloat(el.getAttribute('data-backdrop-blur')) || 0;
    if (blur <= 0) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const computed = window.getComputedStyle(el);
    const rawRadius = parseFloat(computed.borderRadius) || 999;

    pills.push({
      x: (rect.left - rootRect.left) * scaleFactor,
      y: (rect.top - rootRect.top) * scaleFactor,
      w: rect.width * scaleFactor,
      h: rect.height * scaleFactor,
      r: Math.min(rect.height * scaleFactor * 0.5, rawRadius * scaleFactor),
      blur,
    });
  });

  return { cards, pills };
}

/**
 * Paint true Retina frosted Liquid Glass backdrop blur behind every card & pill,
 * plus clean native Canvas 2D outer drop shadows / glows when using html2canvas foreground.
 */
function paintBackdropAndGlassEffects(
  compositeCtx,
  bgCanvas,
  surfaces,
  appSettings,
  scaleFactor,
  { paintNativeCardShadows = false } = {}
) {
  const width = bgCanvas.width;
  const height = bgCanvas.height;
  const cardBlur = appSettings?.cardBlur ?? 24;
  const cardBrightness = appSettings?.cardSurfaceBrightness ?? 100;
  const shadow = (appSettings?.cardShadowIntensity ?? 35) / 100;
  const specular = (appSettings?.cardSpecularIntensity ?? 26) / 100;
  const innerGlow = (appSettings?.cardInnerGlow ?? 12) / 100;
  const outerGlow = (appSettings?.cardOuterGlow ?? 0) / 100;
  const outerGlowHex = appSettings?.cardOuterGlowColor || '#38bdf8';

  let cardBlurredBg = null;
  if (cardBlur > 0 && surfaces.cards.length > 0) {
    cardBlurredBg = createFilteredCanvas(bgCanvas, {
      blurPx: cardBlur * scaleFactor,
      brightnessPct: cardBrightness,
      saturationPct: 165,
    });
  }

  for (const card of surfaces.cards) {
    // 1. Clean native outer drop shadow & outer glow (clipped strictly OUTSIDE the rounded card via evenodd!)
    if (paintNativeCardShadows) {
      const drawOuterShadow = (color, blurCss, offsetYCss) => {
        compositeCtx.save();
        compositeCtx.beginPath();
        compositeCtx.rect(0, 0, width, height);
        traceRoundedRect(compositeCtx, card.x, card.y, card.w, card.h, card.r);
        compositeCtx.clip('evenodd');

        compositeCtx.shadowColor = color;
        compositeCtx.shadowBlur = blurCss * scaleFactor;
        compositeCtx.shadowOffsetX = 0;
        compositeCtx.shadowOffsetY = offsetYCss * scaleFactor;
        compositeCtx.fillStyle = '#000000';
        compositeCtx.beginPath();
        traceRoundedRect(compositeCtx, card.x, card.y, card.w, card.h, card.r);
        compositeCtx.fill();
        compositeCtx.restore();
      };

      if (shadow > 0) {
        drawOuterShadow(
          `rgba(0, 0, 0, ${(shadow * 0.62).toFixed(2)})`,
          Math.round(18 + shadow * 22),
          Math.round(7 + shadow * 14)
        );
      }
      if (outerGlow > 0) {
        drawOuterShadow(
          hexToRgba(outerGlowHex, outerGlow * 0.55),
          Math.round(12 + outerGlow * 28),
          0
        );
      } else if (card.glowKey && LEGACY_GLOW_COLORS[card.glowKey]) {
        drawOuterShadow(LEGACY_GLOW_COLORS[card.glowKey], 18, 0);
      }
    }

    // 2. Real frosted Liquid Glass backdrop blur clipped inside the card's exact rounded rectangle
    if (cardBlurredBg) {
      compositeCtx.save();
      compositeCtx.beginPath();
      traceRoundedRect(compositeCtx, card.x, card.y, card.w, card.h, card.r);
      compositeCtx.clip();
      compositeCtx.drawImage(cardBlurredBg, 0, 0);
      compositeCtx.restore();
    }

    // 3. Subtle top specular refraction rim & soft feathered inner glow (never a hard double-border!)
    if (paintNativeCardShadows && (specular > 0 || innerGlow > 0)) {
      compositeCtx.save();
      compositeCtx.beginPath();
      traceRoundedRect(compositeCtx, card.x, card.y, card.w, card.h, card.r);
      compositeCtx.clip();

      if (innerGlow > 0) {
        // Draw stroke OUTSIDE clip perimeter with shadowBlur so only a smooth, feathered inner glow appears inside
        compositeCtx.save();
        compositeCtx.shadowColor = `rgba(255, 255, 255, ${(innerGlow * 0.24).toFixed(3)})`;
        compositeCtx.shadowBlur = Math.round(12 + innerGlow * 20) * scaleFactor;
        compositeCtx.shadowOffsetX = 0;
        compositeCtx.shadowOffsetY = 0;
        compositeCtx.strokeStyle = 'rgba(255, 255, 255, 0.01)';
        compositeCtx.lineWidth = 2 * scaleFactor;
        compositeCtx.beginPath();
        traceRoundedRect(
          compositeCtx,
          card.x - scaleFactor,
          card.y - scaleFactor,
          card.w + 2 * scaleFactor,
          card.h + 2 * scaleFactor,
          card.r + scaleFactor
        );
        compositeCtx.stroke();
        compositeCtx.restore();
      }

      if (specular > 0) {
        compositeCtx.strokeStyle = `rgba(255, 255, 255, ${(specular * 0.5).toFixed(3)})`;
        compositeCtx.lineWidth = 1.1 * scaleFactor;
        compositeCtx.beginPath();
        compositeCtx.moveTo(card.x + card.r * 0.55, card.y + 0.7 * scaleFactor);
        compositeCtx.lineTo(card.x + card.w - card.r * 0.55, card.y + 0.7 * scaleFactor);
        compositeCtx.stroke();
      }
      compositeCtx.restore();
    }
  }

  releaseCanvas(cardBlurredBg);

  // 4. Frosted blur behind header pills & custom text pills
  if (surfaces.pills.length > 0) {
    const pillBlurCache = new Map();
    for (const pill of surfaces.pills) {
      const key = Math.round(pill.blur);
      let blurCanvas = pillBlurCache.get(key);
      if (!blurCanvas) {
        blurCanvas = createFilteredCanvas(bgCanvas, {
          blurPx: key * scaleFactor,
          saturationPct: 140,
        });
        pillBlurCache.set(key, blurCanvas);
      }
      compositeCtx.save();
      compositeCtx.beginPath();
      traceRoundedRect(compositeCtx, pill.x, pill.y, pill.w, pill.h, pill.r);
      compositeCtx.clip();
      compositeCtx.drawImage(blurCanvas, 0, 0);
      compositeCtx.restore();
    }
    for (const c of pillBlurCache.values()) {
      releaseCanvas(c);
    }
  }
}

// ============================================================================
// STEP 3: TRANSPARENT FOREGROUND RENDERERS (NATIVE SVG & CALIBRATED HTML2CANVAS)
// ============================================================================

const BACKGROUND_LAYER_SELECTORS =
  '.wallpaper-base-layer, .wallpaper-photo-container, .wallpaper-bg-overlay, .wallpaper-vignette, .wallpaper-noise, .wallpaper-decor-layer';

function stripBackgroundLayersForForeground(clonedArea) {
  clonedArea.querySelectorAll(BACKGROUND_LAYER_SELECTORS).forEach((el) => el.remove());
  clonedArea.style.background = 'transparent';
  clonedArea.style.backgroundColor = 'transparent';
  clonedArea.style.backgroundImage = 'none';

  // Disable transitions so cards-container auto-fit transform renders instantaneously
  const cardsContainer = clonedArea.querySelector('.cards-container');
  if (cardsContainer) {
    cardsContainer.style.transition = 'none';
  }

  // Backdrop blur is already painted on compositeCanvas at full 1080x2412 Retina quality
  clonedArea.querySelectorAll('.day-card, [data-backdrop-blur]').forEach((el) => {
    el.style.backdropFilter = 'none';
    el.style.WebkitBackdropFilter = 'none';
  });

  // Never leak hover outlines into exported wallpaper
  clonedArea.querySelectorAll('.custom-wallpaper-element').forEach((el) => {
    el.style.outline = 'none';
    el.style.cursor = 'default';
  });
}

function detectForegroundQuarterBug(canvas, hasCards) {
  if (!hasCards) return false;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  // Also acts as an explicit canvas taint check (throws SecurityError if browser tainted foreignObject!)
  const w = canvas.width;
  const h = canvas.height;

  // Check if lower/right 2/3 of foreground canvas is completely empty while top-left 1/3 has content
  let bottomRightHasPixels = false;
  for (let y = Math.round(h * 0.42); y < Math.round(h * 0.9); y += 28) {
    for (let x = Math.round(w * 0.42); x < Math.round(w * 0.88); x += 48) {
      if (ctx.getImageData(x, y, 1, 1).data[3] > 8) {
        bottomRightHasPixels = true;
        break;
      }
    }
    if (bottomRightHasPixels) break;
  }
  if (bottomRightHasPixels) return false;

  let topLeftHasPixels = false;
  for (let y = Math.round(h * 0.05); y < Math.round(h * 0.32); y += 16) {
    for (let x = Math.round(w * 0.05); x < Math.round(w * 0.32); x += 24) {
      if (ctx.getImageData(x, y, 1, 1).data[3] > 8) {
        topLeftHasPixels = true;
        break;
      }
    }
    if (topLeftHasPixels) break;
  }
  return topLeftHasPixels;
}

async function renderNativeForegroundCanvas(
  originalArea,
  stagedClone,
  baseWidth,
  baseHeight,
  targetWidth,
  targetHeight,
  hasCards
) {
  const embeddedCss = await getEmbeddedStylesheets(originalArea, { includeFonts: true });
  const rootVars = getRootCssVariablesText();
  const bodyComputed = window.getComputedStyle(document.body);

  const fgClone = stagedClone.cloneNode(true);
  await prepareClonedTree(originalArea, fgClone);
  stripBackgroundLayersForForeground(fgClone);

  const origContentBody = stagedClone.querySelector('.content-body');
  const cloneContentBody = fgClone.querySelector('.content-body');
  if (origContentBody && cloneContentBody && origContentBody.offsetHeight > 0) {
    cloneContentBody.style.width = `${origContentBody.offsetWidth}px`;
    cloneContentBody.style.height = `${origContentBody.offsetHeight}px`;
  }

  // Inherit the page's base typography (Tailwind sets html line-height: 1.5). Inside an SVG <foreignObject>
  // nothing is inherited from <body>, so without this every un-styled text line (e.g. day titles) would be
  // 20% shorter than in the live preview and cards would drift out of alignment.
  const bodyFontPx = parseFloat(bodyComputed.fontSize) || 16;
  const bodyLineRatio = (() => {
    const lh = parseFloat(bodyComputed.lineHeight);
    if (Number.isNaN(lh) || !bodyFontPx) return 1.5;
    return Math.round((lh / bodyFontPx) * 1000) / 1000;
  })();

  const wrapperShell = document.createElement('div');
  wrapperShell.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  wrapperShell.style.cssText = `${rootVars} width:${baseWidth}px; height:${baseHeight}px; margin:0; padding:0; overflow:hidden; background:transparent; font-family:${bodyComputed.fontFamily}; font-size:${bodyFontPx}px; line-height:${bodyLineRatio}; font-weight:${bodyComputed.fontWeight}; letter-spacing:${bodyComputed.letterSpacing}; color:${bodyComputed.color}; -webkit-font-smoothing:antialiased; box-sizing:border-box;`;

  const mockupShell = document.createElement('div');
  mockupShell.className = 'phone-mockup';
  mockupShell.style.cssText = `width:${baseWidth}px; height:${baseHeight}px; margin:0; padding:0; border:none; border-radius:0; box-shadow:none; background:transparent; position:relative; overflow:hidden;`;

  mockupShell.appendChild(fgClone);
  wrapperShell.appendChild(mockupShell);

  const serializedHtml = new XMLSerializer().serializeToString(wrapperShell);

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${targetWidth}" height="${targetHeight}" viewBox="0 0 ${baseWidth} ${baseHeight}">
    <defs>
      <style type="text/css"><![CDATA[
        ${embeddedCss}
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      ]]></style>
    </defs>
    <foreignObject x="0" y="0" width="${baseWidth}" height="${baseHeight}">
      ${serializedHtml}
    </foreignObject>
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  const img = await loadImageSafe(svgDataUrl, 10000);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Throws SecurityError immediately if Firefox / Brave / Safari tainted the foreignObject canvas!
  ctx.getImageData(0, 0, 1, 1);

  if (detectForegroundQuarterBug(canvas, hasCards)) {
    releaseCanvas(canvas);
    throw new Error('Detected WebKit foreignObject 1/3 viewBox bug — switching to offscreen renderer.');
  }

  return canvas;
}

// ----------------------------------------------------------------------------
// NATIVE-QUALITY TEXT OVERLAY (glyph positions come straight from the DOM layout)
// ----------------------------------------------------------------------------

function parseCssColor(str) {
  if (!str) return null;
  if (str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const m = str.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.%]+))?\s*\)/i);
  if (!m) return null;
  let a = 1;
  if (m[4] !== undefined) {
    a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  }
  return { r: Math.round(+m[1]), g: Math.round(+m[2]), b: Math.round(+m[3]), a };
}

function splitTopLevelCommas(str) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function parseTextShadows(str) {
  if (!str || str === 'none') return [];
  return splitTopLevelCommas(str)
    .map((part) => {
      const colorMatch = part.match(/rgba?\([^)]*\)/i);
      const color = colorMatch ? colorMatch[0] : 'rgba(0,0,0,0.5)';
      const nums = part
        .replace(color, '')
        .trim()
        .split(/\s+/)
        .map((n) => parseFloat(n))
        .filter((n) => !Number.isNaN(n));
      return { color, x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0 };
    })
    .filter((s) => s.x !== 0 || s.y !== 0 || s.blur !== 0);
}

function accumulatedScaleAndOpacity(el, root) {
  let scale = 1;
  let opacity = 1;
  for (let n = el; n; n = n.parentElement) {
    const cs = window.getComputedStyle(n);
    const o = parseFloat(cs.opacity);
    if (!Number.isNaN(o)) opacity *= o;
    if (cs.transform && cs.transform !== 'none') {
      try {
        const m = new DOMMatrixReadOnly(cs.transform);
        scale *= Math.hypot(m.a, m.b) || 1;
      } catch {
        // Ignore unparsable transform
      }
    }
    if (n === root) break;
  }
  return { scale, opacity };
}

function collectTextRuns(root, scaleFactor) {
  const rootRect = root.getBoundingClientRect();
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  const range = document.createRange();
  const runs = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  let node = walker.nextNode();
  while (node) {
    const raw = node.nodeValue || '';
    const parent = node.parentElement;
    if (raw.trim() && parent) {
      const cs = window.getComputedStyle(parent);
      const color = parseCssColor(cs.color);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && color && color.a > 0) {
        const { scale, opacity } = accumulatedScaleAndOpacity(parent, root);
        if (opacity > 0) {
          const fontPx = parseFloat(cs.fontSize) * scale * scaleFactor;
          const font = `${cs.fontStyle} ${cs.fontWeight} ${fontPx}px ${cs.fontFamily}`;
          measureCtx.font = font;
          const transformMode = cs.textTransform;
          const glyphs = [];
          let idx = 0;
          for (const ch of raw) {
            if (!/\s/.test(ch)) {
              range.setStart(node, idx);
              range.setEnd(node, idx + ch.length);
              const r = range.getBoundingClientRect();
              if (r.width > 0 || r.height > 0) {
                const drawCh =
                  transformMode === 'uppercase'
                    ? ch.toUpperCase()
                    : transformMode === 'lowercase'
                    ? ch.toLowerCase()
                    : ch;
                const m = measureCtx.measureText(drawCh);
                const asc = m.fontBoundingBoxAscent ?? fontPx * 0.8;
                const desc = m.fontBoundingBoxDescent ?? fontPx * 0.2;
                const rectH = r.height * scaleFactor;
                glyphs.push({
                  ch: drawCh,
                  x: (r.left - rootRect.left) * scaleFactor,
                  y: (r.top - rootRect.top) * scaleFactor + (rectH - (asc + desc)) / 2 + asc,
                });
              }
            }
            idx += ch.length;
          }

          if (glyphs.length > 0) {
            const shadowScale = scale * scaleFactor;
            runs.push({
              font,
              color,
              opacity,
              glyphs,
              shadows: parseTextShadows(cs.textShadow).map((s) => ({
                color: s.color,
                x: s.x * shadowScale,
                y: s.y * shadowScale,
                blur: s.blur * shadowScale,
              })),
            });
          }
        }
      }
    }
    node = walker.nextNode();
  }
  releaseCanvas(measureCanvas);
  return runs;
}

function hideTextForBoxPass(root) {
  const all = [root, ...root.querySelectorAll('*')];
  for (const el of all) {
    el.style.setProperty('color', 'transparent', 'important');
    el.style.setProperty('text-shadow', 'none', 'important');
    el.style.setProperty('-webkit-text-fill-color', 'transparent', 'important');
  }
}

function drawTextRuns(ctx, runs) {
  // Shadows are drawn by placing the glyph far off-canvas and offsetting its shadow back in place,
  // so semi-transparent text never gets double-painted edges.
  const OFFSET = 4000;
  ctx.save();
  // html2canvas leaves its own scale()/translate() on the context — always draw in raw canvas pixels
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  for (const run of runs) {
    ctx.font = run.font;
    ctx.globalAlpha = Math.max(0, Math.min(1, run.opacity));

    for (let i = run.shadows.length - 1; i >= 0; i--) {
      const sh = run.shadows[i];
      ctx.save();
      ctx.shadowColor = sh.color;
      ctx.shadowBlur = sh.blur;
      ctx.shadowOffsetX = sh.x + OFFSET;
      ctx.shadowOffsetY = sh.y;
      ctx.fillStyle = '#000000';
      for (const g of run.glyphs) {
        ctx.fillText(g.ch, g.x - OFFSET, g.y);
      }
      ctx.restore();
    }

    ctx.fillStyle = `rgba(${run.color.r}, ${run.color.g}, ${run.color.b}, ${run.color.a})`;
    for (const g of run.glyphs) {
      ctx.fillText(g.ch, g.x, g.y);
    }
  }

  ctx.restore();
}

async function renderHtml2CanvasForeground(
  stagedClone,
  appSettings,
  baseWidth,
  baseHeight,
  targetWidth,
  targetHeight,
  scaleFactor
) {
  stripBackgroundLayersForForeground(stagedClone);

  // Fix html2canvas 1.4.1's CanvasRenderer.mask() bug on rounded elements with box-shadow:
  // Fold Liquid Glass specular gradient into backgroundImage & clear box-shadow
  // (outer shadow, outer glow, top specular hairline & inner glow are painted cleanly on compositeCanvas!).
  stagedClone.querySelectorAll('.day-card').forEach((card) => {
    const specEl = card.querySelector('.day-card-specular');
    const specBg = specEl?.style?.backgroundImage || specEl?.style?.background || '';
    if (specEl) specEl.remove();

    if (specBg && specBg.includes('gradient')) {
      const existingBgImg = card.style.backgroundImage;
      if (existingBgImg && existingBgImg !== 'none') {
        card.style.backgroundImage = `${specBg}, ${existingBgImg}`;
      } else {
        card.style.backgroundImage = specBg;
      }
    }

    card.style.setProperty('box-shadow', 'none', 'important');
  });

  stagedClone
    .querySelectorAll('.custom-wallpaper-element, .class-time, [data-backdrop-blur]')
    .forEach((el) => {
      el.style.setProperty('box-shadow', 'none', 'important');
    });

  await new Promise((r) => setTimeout(r, 30));

  // Measure final settled card & pill rects right before capture so frosted glass aligns sub-pixel!
  const settledSurfaces = measureGlassSurfaces(stagedClone, scaleFactor);

  // TEXT IS NEVER RENDERED BY html2canvas (its baseline math is off by 2-4px for web fonts).
  // Instead we read the browser's own glyph positions from the live DOM layout (so the header lockup,
  // time pills, subjects & rooms are pixel-identical to the preview) and paint them natively on canvas.
  const textRuns = collectTextRuns(stagedClone, scaleFactor);
  hideTextForBoxPass(stagedClone);

  const rendered = await html2canvas(stagedClone, {
    width: baseWidth,
    height: baseHeight,
    scale: scaleFactor,
    x: 0,
    y: 0,
    scrollX: 0,
    scrollY: 0,
    windowWidth: baseWidth,
    windowHeight: baseHeight,
    useCORS: true,
    allowTaint: false,
    backgroundColor: null,
    logging: false,
  });

  let outCanvas = rendered;
  if (rendered.width !== targetWidth || rendered.height !== targetHeight) {
    const exact = document.createElement('canvas');
    exact.width = targetWidth;
    exact.height = targetHeight;
    const eCtx = exact.getContext('2d');
    eCtx.imageSmoothingEnabled = true;
    eCtx.imageSmoothingQuality = 'high';
    eCtx.drawImage(rendered, 0, 0, targetWidth, targetHeight);
    releaseCanvas(rendered);
    outCanvas = exact;
  }

  drawTextRuns(outCanvas.getContext('2d'), textRuns);
  return { canvas: outCanvas, surfaces: settledSurfaces };
}

// ============================================================================
// PUBLIC EXPORT PIPELINE
// ============================================================================

/**
 * Generate exact 1080x2412 HD Wallpaper Canvas across ALL browsers (iOS, Android, Desktop)
 * Guarantees 100% WYSIWYG parity with the live phone preview including real Liquid Glass blur!
 */
export async function generateHDWallpaperCanvas(appSettings, options = {}) {
  const { forceOffscreen = false } = options;

  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  }

  const cfg = HD_WALLPAPER_CONFIG;
  const originalArea = document.getElementById('wallpaper-area');
  if (!originalArea) {
    throw new Error('Wallpaper area element #wallpaper-area not found.');
  }

  const baseWidth = cfg.dimensions.baseWidth || 360;
  const baseHeight = cfg.dimensions.baseHeight || 804;
  const targetWidth = cfg.dimensions.width || 1080;
  const targetHeight = cfg.dimensions.height || 2412;
  const scaleFactor = targetWidth / baseWidth;
  const fallbackBgColor =
    appSettings?.bgMode === 'solid' && appSettings?.bgSolidColor
      ? appSettings.bgSolidColor
      : cfg.dimensions.backgroundColor || '#020617';

  // On iOS / Safari / WebKit / In-App WebViews, always use calibrated offscreen foreground.
  // Add ?engine=safe to the URL to force this renderer on any browser (debug / last-resort fallback).
  let forceSafeEngine = false;
  try {
    forceSafeEngine = new URLSearchParams(window.location.search).get('engine') === 'safe';
  } catch {
    forceSafeEngine = false;
  }
  const useOffscreenFirst =
    forceOffscreen || forceSafeEngine || isSafariBrowser() || isIOSDevice() || isInAppBrowser();

  // Mount an isolated 1:1 unscaled clone offscreen to measure exact card/pill rects
  // (immune to mobile preview scaling, scrollY, and media-query transforms!)
  const stagingHost = document.createElement('div');
  stagingHost.setAttribute('aria-hidden', 'true');
  stagingHost.style.cssText = `
    position: fixed;
    left: -4000px;
    top: 0px;
    width: ${baseWidth}px;
    height: ${baseHeight}px;
    overflow: hidden;
    margin: 0;
    padding: 0;
    z-index: -1;
    pointer-events: none;
    background: transparent;
  `;

  const stagedClone = originalArea.cloneNode(true);
  stagedClone.removeAttribute('id');
  stagedClone.classList.add('wallpaper-canvas-root');
  stagedClone.querySelectorAll('[data-export-ignore="true"]').forEach((el) => el.remove());

  // Preserve exact #wallpaper-area flex column container geometry even without id="wallpaper-area"
  stagedClone.style.display = 'flex';
  stagedClone.style.flexDirection = 'column';
  stagedClone.style.position = 'relative';
  stagedClone.style.overflow = 'hidden';
  stagedClone.style.width = `${baseWidth}px`;
  stagedClone.style.height = `${baseHeight}px`;
  stagedClone.style.minWidth = `${baseWidth}px`;
  stagedClone.style.minHeight = `${baseHeight}px`;
  stagedClone.style.maxWidth = `${baseWidth}px`;
  stagedClone.style.maxHeight = `${baseHeight}px`;
  stagedClone.style.borderRadius = '0px';
  stagedClone.style.margin = '0px';
  stagedClone.style.transform = 'none';
  stagedClone.style.boxSizing = 'border-box';

  const stagedCardsContainer = stagedClone.querySelector('.cards-container');
  if (stagedCardsContainer) {
    stagedCardsContainer.style.transition = 'none';
  }

  stagingHost.appendChild(stagedClone);
  document.body.appendChild(stagingHost);

  let bgCanvas = null;
  let fgCanvas = null;

  try {
    // Allow browser layout to settle at exact 1:1 360x804
    await new Promise((r) => setTimeout(r, 40));

    // Re-run the SAME density + scale auto-fit as the live preview on the unscaled 360x804 flex container
    const stagedBody = stagedClone.querySelector('.content-body');
    if (stagedBody && stagedCardsContainer) {
      fitCardsToBody({
        bodyEl: stagedBody,
        cardsEl: stagedCardsContainer,
        offsetX: appSettings?.cardsOffsetX ?? 0,
        offsetY: appSettings?.cardsOffsetY ?? 0,
        minLevel: appSettings?.scheduleLayout === 'compact-stack' ? 'compact' : 'normal',
      });
    }

    // Measure exact card & pill rectangles for true Retina Liquid Glass backdrop-blur
    let surfaces = measureGlassSurfaces(stagedClone, scaleFactor);
    const hasCards = surfaces.cards.length > 0;

    // PASS 1: Exact 1080x2412 Background Stack (Photo/Theme/Gradient/Solid + Overlay + Vignette + Grain + Decor)
    bgCanvas = await buildBackgroundStackCanvas(
      originalArea,
      appSettings,
      baseWidth,
      baseHeight,
      targetWidth,
      targetHeight,
      scaleFactor,
      fallbackBgColor,
      !useOffscreenFirst
    );

    // PASS 2: Render Transparent Foreground (Native SVG first on Chromium/Firefox, auto-fallback to html2canvas)
    let usedNativeForeground = false;
    if (!useOffscreenFirst) {
      try {
        fgCanvas = await renderNativeForegroundCanvas(
          originalArea,
          stagedClone,
          baseWidth,
          baseHeight,
          targetWidth,
          targetHeight,
          hasCards
        );
        usedNativeForeground = true;
      } catch (nativeErr) {
        console.warn('Native SVG foreground fell back to offscreen renderer:', nativeErr);
      }
    }

    if (!fgCanvas) {
      const offscreenRes = await renderHtml2CanvasForeground(
        stagedClone,
        appSettings,
        baseWidth,
        baseHeight,
        targetWidth,
        targetHeight,
        scaleFactor
      );
      fgCanvas = offscreenRes.canvas;
      surfaces = offscreenRes.surfaces;
    }

    // PASS 3: Composite Final 1080x2412 Wallpaper:
    //   Background Stack -> Real Liquid Glass Frosted Backdrops (+ clean native shadows on Engine 2) -> Foreground
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = targetWidth;
    finalCanvas.height = targetHeight;
    const fCtx = finalCanvas.getContext('2d');
    fCtx.imageSmoothingEnabled = true;
    fCtx.imageSmoothingQuality = 'high';

    fCtx.drawImage(bgCanvas, 0, 0);
    paintBackdropAndGlassEffects(fCtx, bgCanvas, surfaces, appSettings, scaleFactor, {
      paintNativeCardShadows: !usedNativeForeground,
    });
    fCtx.drawImage(fgCanvas, 0, 0);

    return finalCanvas;
  } finally {
    releaseCanvas(bgCanvas);
    releaseCanvas(fgCanvas);
    if (stagingHost.parentNode) {
      stagingHost.parentNode.removeChild(stagingHost);
    }
  }
}

/**
 * Encode a 1080x2412 canvas into the requested format & quality (single encode pass)
 * Guarantees BOTH `blob` and `dataUrl` are valid across all browsers.
 */
export async function encodeWallpaperCanvas(canvas, formatId = 'png-hq') {
  const fmt = EXPORT_FORMATS.find((f) => f.id === formatId) || EXPORT_FORMATS[0];

  let workingCanvas = canvas;
  let tempCanvas = null;
  if (fmt.quantize) {
    tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const oCtx = tempCanvas.getContext('2d');
    oCtx.drawImage(canvas, 0, 0);
    try {
      const imgData = oCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        data[i] = data[i] & 0xf8;
        data[i + 1] = data[i + 1] & 0xf8;
        data[i + 2] = data[i + 2] & 0xf8;
      }
      oCtx.putImageData(imgData, 0, 0);
      workingCanvas = tempCanvas;
    } catch {
      releaseCanvas(tempCanvas);
      tempCanvas = null;
      workingCanvas = canvas;
    }
  }

  let blob = null;
  if (typeof workingCanvas.toBlob === 'function') {
    blob = await new Promise((resolve) => {
      try {
        workingCanvas.toBlob((b) => resolve(b || null), fmt.mime, fmt.quality);
      } catch {
        resolve(null);
      }
    });
  }

  let dataUrl = '';
  if (blob) {
    dataUrl = await blobToDataURL(blob);
  } else {
    dataUrl = workingCanvas.toDataURL(fmt.mime, fmt.quality);
    blob = dataUrlToBlob(dataUrl, fmt.mime);
  }

  const width = workingCanvas.width;
  const height = workingCanvas.height;

  if (tempCanvas) releaseCanvas(tempCanvas);

  return {
    format: fmt,
    blob,
    dataUrl,
    width,
    height,
    sizeBytes: blob ? blob.size : Math.round((dataUrl.length * 3) / 4),
  };
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildCleanFileName(baseName, ext) {
  const cleanBase =
    (baseName || 'schedule-lockscreen-1080x2412')
      .replace(/\.(png|jpe?g)$/i, '')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .trim() || 'schedule-lockscreen-1080x2412';
  return `${cleanBase}.${ext}`;
}

function fireConfetti() {
  try {
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
  } catch {
    // Ignore confetti failures
  }
}

/**
 * Trigger native iOS / Mobile Share Sheet with image file ("Save Image" -> iPhone Photos / Android Gallery)
 * Must be called directly from a user tap when `encoded` is already ready.
 */
export async function shareWallpaperFile(encoded, fileName, showToast) {
  const blob = encoded?.blob || (encoded?.dataUrl ? dataUrlToBlob(encoded.dataUrl, encoded?.format?.mime) : null);
  if (!blob) return false;
  const fullName = buildCleanFileName(fileName, encoded.format.ext);

  try {
    const file = new File([blob], fullName, { type: encoded.format.mime });
    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
      return false;
    }
    await navigator.share({
      files: [file],
      title: 'Jay Sched Lock Screen Wallpaper',
    });
    fireConfetti();
    if (showToast) {
      showToast(
        isIOSDevice()
          ? 'Opened Save Sheet — tap "Save Image" to add to Photos!'
          : 'Opened Share Sheet — save or share your 1080×2412 wallpaper!',
        'success'
      );
    }
    return true;
  } catch (err) {
    // User cancelled share sheet (not an error)
    if (err?.name === 'AbortError') return true;
    console.warn('Web Share API unavailable or rejected:', err);
    return false;
  }
}

/**
 * Open rendered wallpaper image in a clean new tab (universal fallback for locked-down browsers/WebViews)
 */
export function openWallpaperInNewTab(encoded) {
  if (!encoded) return false;
  try {
    const blob = encoded.blob || (encoded.dataUrl ? dataUrlToBlob(encoded.dataUrl, encoded.format?.mime) : null);
    if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const objectUrl = URL.createObjectURL(blob);
      const win = window.open(objectUrl, '_blank', 'noopener');
      if (win) {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 120000);
        return true;
      }
      URL.revokeObjectURL(objectUrl);
    }
    if (encoded.dataUrl) {
      const win = window.open('', '_blank', 'noopener');
      if (win) {
        win.document.write(
          `<!doctype html><html><head><title>Jay Sched 1080×2412 Wallpaper</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#020617;display:flex;align-items:center;justify-content:center;min-height:100vh}img{max-width:100%;max-height:100vh;object-fit:contain}</style></head><body><img src="${encoded.dataUrl}" alt="1080x2412 Lock Screen Wallpaper"/></body></html>`
        );
        win.document.close();
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Trigger direct file download via Blob ObjectURL with DataURL fallback & generous lifetime
 * (Firefox, Safari, Edge, Brave, Samsung Internet, Chrome all handled reliably)
 */
export function triggerBlobDownload(encoded, fileName, showToast) {
  const fullName = buildCleanFileName(fileName, encoded.format.ext);
  const link = document.createElement('a');
  link.download = fullName;
  link.rel = 'noopener';
  link.style.display = 'none';

  const blob = encoded.blob || (encoded.dataUrl ? dataUrlToBlob(encoded.dataUrl, encoded.format.mime) : null);

  if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (link.parentNode) link.parentNode.removeChild(link);
    }, 1000);
    // Keep ObjectURL alive 60s so Firefox/Safari/mobile download managers never abort
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  } else if (encoded.dataUrl) {
    link.href = encoded.dataUrl;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (link.parentNode) link.parentNode.removeChild(link);
    }, 1000);
  } else {
    throw new Error('No encoded wallpaper image available to download.');
  }

  fireConfetti();
  if (showToast) {
    showToast(
      `Downloaded 1080×2412 ${encoded.format.shortLabel} (${formatFileSize(encoded.sizeBytes)})!`,
      'success'
    );
  }
}

/**
 * Main Export Wallpaper Entrypoint
 */
export async function exportWallpaper(appSettings, showToast, options = {}) {
  const { formatId = 'png-hq', fileName, preRendered, preferShare = false } = options;
  try {
    const encoded =
      preRendered ||
      (await encodeWallpaperCanvas(await generateHDWallpaperCanvas(appSettings), formatId));

    if (preferShare && supportsNativeFileShare(encoded.format.mime)) {
      const shared = await shareWallpaperFile(encoded, fileName, showToast);
      if (shared) return encoded;
    }

    triggerBlobDownload(encoded, fileName, showToast);
    return encoded;
  } catch (err) {
    console.error('Export Error:', err);
    if (showToast) {
      showToast('Direct download blocked — opening Save Preview sheet instead.', 'warning');
    }
    throw err;
  }
}

/**
 * Copy Lock Screen Wallpaper image directly to clipboard (PNG)
 */
export async function copyWallpaperToClipboard(appSettings, showToast, existingCanvas = null) {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== 'function' ||
    typeof window.ClipboardItem === 'undefined'
  ) {
    if (showToast) {
      showToast('Clipboard image copy is not supported by this browser. Use Save / Download instead.', 'warning');
    }
    return;
  }

  try {
    const canvas = existingCanvas || (await generateHDWallpaperCanvas(appSettings));
    const encoded = await encodeWallpaperCanvas(canvas, 'png-hq');
    if (!encoded?.blob) {
      throw new Error('Failed to create image blob');
    }
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': encoded.blob })]);
    if (showToast) {
      showToast('1080×2412 wallpaper copied to clipboard!', 'success');
    }
  } catch (err) {
    console.error('Clipboard Copy Error:', err);
    if (showToast) {
      showToast('Clipboard copy blocked in this browser. Use Save / Download instead.', 'warning');
    }
    throw err;
  }
}
