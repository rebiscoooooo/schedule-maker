/**
 * ============================================================================
 * LIQUID GLASS STYLE ENGINE (src/utils/styleEngine.js)
 * Pure helper functions translating Studio settings into exact CSS styles
 * for both real-time preview and 1080x2412 HD export.
 * ============================================================================
 */

import { TINT_COLORS } from '../constants/config';

/**
 * Parse a hex color string (#rgb or #rrggbb) into [r, g, b]
 */
export function hexToRgb(hex, fallback = [14, 21, 38]) {
  if (!hex || typeof hex !== 'string') return fallback;
  let clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (clean.length !== 6) return fallback;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return fallback;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Build an rgba(...) string from a hex color and 0..1 alpha
 */
export function hexToRgba(hex, alpha = 1, fallback = [14, 21, 38]) {
  const [r, g, b] = hexToRgb(hex, fallback);
  const clamped = Math.max(0, Math.min(1, Number(alpha) || 0));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

/**
 * Compute background CSS for #wallpaper-area depending on bgMode & active custom theme
 */
export function computeWallpaperBackgroundStyle(appSettings, activeCustomTheme) {
  const mode = appSettings.bgMode || (appSettings.customBg ? 'photo' : 'theme');

  if (mode === 'solid') {
    return { background: appSettings.bgSolidColor || '#090d16' };
  }

  if (mode === 'gradient') {
    const c1 = appSettings.bgGradientColor1 || '#141f36';
    const c2 = appSettings.bgGradientColor2 || '#0c1426';
    const c3 = appSettings.bgGradientColor3 || '#020617';
    const use3 = appSettings.bgGradientUse3Stops !== false;
    const stops = use3 ? `${c1} 0%, ${c2} 52%, ${c3} 100%` : `${c1} 0%, ${c2} 100%`;

    if (appSettings.bgGradientType === 'radial') {
      const pos = appSettings.bgGradientRadialPos || '50% 22%';
      return { background: `radial-gradient(circle at ${pos}, ${stops})` };
    }
    const angle = appSettings.bgGradientAngle ?? 150;
    return { background: `linear-gradient(${angle}deg, ${stops})` };
  }

  // Custom saved theme background override
  if (mode === 'theme' && activeCustomTheme?.bgCss) {
    return { background: activeCustomTheme.bgCss };
  }

  // Otherwise let CSS .theme-* class control the background
  return {};
}

/**
 * Compute CSS filter string for the background image / layer
 */
export function computePhotoFilter(appSettings) {
  const parts = [];
  const blur = appSettings.customBgBlur ?? 0;
  const brightness = appSettings.bgBrightness ?? 100;
  const contrast = appSettings.bgContrast ?? 100;
  const saturation = appSettings.bgSaturation ?? 100;

  if (blur > 0) parts.push(`blur(${blur}px)`);
  if (brightness !== 100) parts.push(`brightness(${brightness}%)`);
  if (contrast !== 100) parts.push(`contrast(${contrast}%)`);
  if (saturation !== 100) parts.push(`saturate(${saturation}%)`);

  return parts.length > 0 ? parts.join(' ') : 'none';
}

/**
 * Compute overlay background color & opacity
 */
export function computeOverlayBackground(appSettings) {
  const hasPhoto = Boolean(appSettings.customBg) && (appSettings.bgMode === 'photo' || (!appSettings.bgMode && appSettings.customBg));
  const enabled = appSettings.bgOverlayEnabled ?? hasPhoto;
  if (!enabled) return null;

  const opacity = appSettings.customBgOpacity ?? 0.65;
  if (opacity <= 0) return null;

  const overlayMode = appSettings.bgOverlayMode || 'dark';
  if (overlayMode === 'light') {
    return `rgba(248, 250, 252, ${opacity})`;
  }
  if (overlayMode === 'custom' && appSettings.bgOverlayColor) {
    return hexToRgba(appSettings.bgOverlayColor, opacity, [2, 6, 23]);
  }

  // Dark / swatch tint mode
  if (appSettings.bgOverlayColor && overlayMode === 'dark') {
    return hexToRgba(appSettings.bgOverlayColor, opacity, [2, 6, 23]);
  }
  const rgb = TINT_COLORS[appSettings.customBgTintColor || 'midnight'] || TINT_COLORS.midnight;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${opacity})`;
}

/**
 * Compute Liquid Glass styling for a DayCard (supporting per-day color overrides)
 */
export function computeDayCardStyles(appSettings, day) {
  const dayCustomHex = appSettings.dayCardColors?.[day] || null;
  const baseHex = dayCustomHex || appSettings.cardTintColor || '#0e1526';
  const secondHex = appSettings.cardTintColor2 || '#1a2540';
  const opacity = (appSettings.cardOpacity ?? 72) / 100;
  const blur = appSettings.cardBlur ?? 24;
  const borderOpacity = (appSettings.cardBorderOpacity ?? 14) / 100;
  const borderThickness = appSettings.cardBorderThickness ?? 1;
  const borderHex = appSettings.cardBorderColor || '#ffffff';
  const specular = (appSettings.cardSpecularIntensity ?? 26) / 100;
  const innerGlow = (appSettings.cardInnerGlow ?? 12) / 100;
  const outerGlow = (appSettings.cardOuterGlow ?? 0) / 100;
  const outerGlowHex = appSettings.cardOuterGlowColor || '#38bdf8';
  const shadow = (appSettings.cardShadowIntensity ?? 35) / 100;
  const radius = appSettings.cardRadius ?? 18;
  const brightness = appSettings.cardSurfaceBrightness ?? 100;

  let background;
  if (appSettings.cardStyle === 'soft-gradient' && !dayCustomHex) {
    background = `linear-gradient(145deg, ${hexToRgba(baseHex, opacity)} 0%, ${hexToRgba(secondHex, opacity * 0.92)} 100%)`;
  } else {
    background = hexToRgba(baseHex, opacity);
  }

  const shadows = [];
  if (shadow > 0) {
    shadows.push(`0 ${Math.round(8 + shadow * 16)}px ${Math.round(20 + shadow * 26)}px -4px rgba(0, 0, 0, ${(shadow * 0.65).toFixed(2)})`);
  }
  if (specular > 0) {
    shadows.push(`inset 0 1px 0.5px rgba(255, 255, 255, ${(specular * 0.85).toFixed(2)})`);
  }
  if (innerGlow > 0) {
    shadows.push(`inset 0 0 ${Math.round(12 + innerGlow * 22)}px rgba(255, 255, 255, ${(innerGlow * 0.28).toFixed(2)})`);
  }
  if (outerGlow > 0) {
    shadows.push(`0 0 ${Math.round(12 + outerGlow * 28)}px ${hexToRgba(outerGlowHex, outerGlow * 0.55)}`);
  }

  const cardStyle = {
    background,
    backdropFilter: blur > 0 ? `blur(${blur}px) saturate(165%) brightness(${brightness}%)` : 'none',
    WebkitBackdropFilter: blur > 0 ? `blur(${blur}px) saturate(165%) brightness(${brightness}%)` : 'none',
    border: borderThickness > 0 ? `${borderThickness}px solid ${hexToRgba(borderHex, borderOpacity, [255, 255, 255])}` : 'none',
    borderRadius: `${radius}px`,
    padding: `${appSettings.cardPaddingY ?? 10}px ${appSettings.cardPaddingX ?? 14}px`,
    boxShadow: shadows.length > 0 ? shadows.join(', ') : 'none',
    width: `${appSettings.cardsWidthPercent ?? 93}%`,
    textAlign: appSettings.cardTextAlign || 'left',
  };

  // Subtle refractive diagonal highlight sheen inside glass card
  const specularStyle =
    specular > 0.02
      ? {
          background: `linear-gradient(155deg, rgba(255, 255, 255, ${(specular * 0.24).toFixed(3)}) 0%, rgba(255, 255, 255, ${(specular * 0.05).toFixed(3)}) 38%, transparent 62%)`,
        }
      : null;

  return { cardStyle, specularStyle };
}

/**
 * Compute text shadow string scaled by textShadowIntensity (0..100)
 */
export function computeTextShadow(intensity = 50, strong = false) {
  const v = Math.max(0, Math.min(100, Number(intensity) || 0)) / 100;
  if (v <= 0.01) return 'none';
  if (strong) {
    return `0 4px ${Math.round(14 + v * 12)}px rgba(0, 0, 0, ${(0.15 + v * 0.55).toFixed(2)}), 0 0 ${Math.round(18 + v * 20)}px rgba(255, 255, 255, ${(v * 0.2).toFixed(2)})`;
  }
  return `0 2px ${Math.round(6 + v * 10)}px rgba(0, 0, 0, ${(0.15 + v * 0.55).toFixed(2)})`;
}

/**
 * Read any File/Blob cleanly as a DataURL via FileReader
 */
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const res = ev.target?.result;
        if (typeof res === 'string' && res.length > 0) resolve(res);
        else reject(new Error('Empty file data'));
      };
      reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
      reader.readAsDataURL(file);
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Load an image URL/DataURL into an HTMLImageElement with decode() & timeout protection
 */
function loadImageFromSrc(src, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Image load timed out'));
      }
    }, timeoutMs);

    const finish = (ok, payload) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (ok) resolve(payload);
      else reject(payload);
    };

    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => {});
        }
      } catch {
        // Ignore decode rejection if image is already loaded
      }
      if ((img.naturalWidth || img.width) > 0 && (img.naturalHeight || img.height) > 0) {
        finish(true, img);
      } else {
        finish(false, new Error('Decoded image has zero dimensions'));
      }
    };
    img.onerror = () => finish(false, new Error('Browser could not decode image'));
    img.src = src;
  });
}

/**
 * Draw an ImageBitmap or HTMLImageElement onto an offscreen canvas, returning a valid image DataURL.
 * Releases GPU canvas memory immediately after encoding (important on iOS Safari & low-RAM Android).
 */
function encodeSourceToDataUrl(source, srcW, srcH, maxDim, preferPng) {
  const ratio = Math.min(maxDim / srcW, maxDim / srcH, 1);
  const targetW = Math.max(1, Math.round(srcW * ratio));
  const targetH = Math.max(1, Math.round(srcH * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    if (!preferPng) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetW, targetH);

    let dataUrl = '';
    if (preferPng) {
      const pngUrl = canvas.toDataURL('image/png');
      // Only keep PNG if reasonably sized; otherwise use high-quality JPEG for fast exports & storage
      if (pngUrl && pngUrl.startsWith('data:image/png') && pngUrl.length <= 2.4 * 1024 * 1024) {
        dataUrl = pngUrl;
      }
    }
    if (!dataUrl) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.91);
    }
    if (!dataUrl || !dataUrl.startsWith('data:image/') || dataUrl.length < 100) {
      throw new Error('Canvas returned empty image data');
    }
    return dataUrl;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Cross-browser resilient photo uploader & optimizer.
 * Handles EXIF orientation, 48MP mobile photos, strict WebViews (Messenger/FB/IG/Android),
 * privacy browsers blocking blob: or canvas.toDataURL, and detects unsupported HEIC files.
 */
export async function optimizeUploadedImage(file, maxDimension = 1800) {
  if (!file || (typeof file.size === 'number' && file.size === 0)) {
    throw new Error('Selected file is empty.');
  }

  const fileName = (file.name || '').toLowerCase();
  const fileType = (file.type || '').toLowerCase();
  const isHeic =
    fileType.includes('heic') ||
    fileType.includes('heif') ||
    fileName.endsWith('.heic') ||
    fileName.endsWith('.heif');
  const preferPng = fileType === 'image/png' || fileName.endsWith('.png');

  const tryEncodeWithFallbackScale = (source, w, h) => {
    try {
      return encodeSourceToDataUrl(source, w, h, maxDimension, preferPng);
    } catch {
      // Retry at smaller dimension for low-RAM mobile browsers
      return encodeSourceToDataUrl(source, w, h, Math.min(1280, maxDimension), false);
    }
  };

  // Tier 1: createImageBitmap (respects EXIF orientation cleanly on iOS/Android/Desktop)
  if (typeof createImageBitmap === 'function') {
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(file);
      if (bitmap && bitmap.width > 0 && bitmap.height > 0) {
        return tryEncodeWithFallbackScale(bitmap, bitmap.width, bitmap.height);
      }
    } catch {
      // Fall through to Tier 2
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        try {
          bitmap.close();
        } catch {
          // Ignore close errors
        }
      }
    }
  }

  // Tier 2: ObjectURL -> HTMLImageElement -> Canvas
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    let objectUrl = null;
    try {
      objectUrl = URL.createObjectURL(file);
      const img = await loadImageFromSrc(objectUrl);
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      return tryEncodeWithFallbackScale(img, w, h);
    } catch {
      // Fall through to Tier 3
    } finally {
      if (objectUrl) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // Ignore revoke errors
        }
      }
    }
  }

  // Tier 3: FileReader DataURL -> HTMLImageElement -> Canvas (works when blob: URLs are blocked)
  let rawDataUrl = null;
  try {
    rawDataUrl = await readFileAsDataUrl(file);
    // Repair missing/generic MIME in DataURL when Android/MIUI file pickers omit file.type
    if (rawDataUrl.startsWith('data:application/octet-stream') || rawDataUrl.startsWith('data:;')) {
      const extMime = fileName.endsWith('.png')
        ? 'image/png'
        : fileName.endsWith('.webp')
        ? 'image/webp'
        : fileName.endsWith('.gif')
        ? 'image/gif'
        : 'image/jpeg';
      rawDataUrl = rawDataUrl.replace(/^data:[^;]*;/, `data:${extMime};`);
    }

    const img = await loadImageFromSrc(rawDataUrl);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    try {
      return tryEncodeWithFallbackScale(img, w, h);
    } catch {
      // Tier 4: Privacy browsers blocking canvas.toDataURL (e.g. strict Brave/CanvasBlocker)
      if (
        rawDataUrl.startsWith('data:image/') &&
        !rawDataUrl.startsWith('data:image/heic') &&
        !rawDataUrl.startsWith('data:image/heif') &&
        rawDataUrl.length <= 10 * 1024 * 1024
      ) {
        return rawDataUrl;
      }
    }
  } catch {
    // Fall through to clear error
  }

  if (isHeic) {
    const err = new Error(
      'HEIC/HEIF photos are not supported by this browser. Please select a JPG/PNG photo or take a screenshot.'
    );
    err.code = 'UNSUPPORTED_HEIC';
    throw err;
  }

  throw new Error('Unable to decode image in this browser. Please try a JPG or PNG photo.');
}

/**
 * Format current date for optional lock screen / wallpaper date pill
 */
export function getFormattedCurrentDate() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  } catch {
    return 'Monday, September 1';
  }
}

/**
 * Lightweight base64-encoded SVG noise data URL for wallpaper grain texture.
 * Base64 encoding guarantees 100% safe XML serialization inside SVG <foreignObject> exports.
 */
const NOISE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/></filter><rect width="180" height="180" filter="url(%23n)" opacity="1"/></svg>`;
export const NOISE_DATA_URL = `url("data:image/svg+xml;base64,${
  typeof btoa === 'function'
    ? btoa(
        `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/></filter><rect width="180" height="180" filter="url(#n)" opacity="1"/></svg>`
      )
    : ''
}")`;
void NOISE_SVG;
