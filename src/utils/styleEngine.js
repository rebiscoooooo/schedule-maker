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
 * Downscale excessively large uploaded photos gracefully on an offscreen canvas
 * so exports stay ultra-crisp at 1080x2412 without leaking memory or blowing localStorage.
 */
export function optimizeUploadedImage(file, maxDimension = 2200) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width <= maxDimension && height <= maxDimension && file.size <= 2.2 * 1024 * 1024) {
          // Small enough: read cleanly as DataURL
          URL.revokeObjectURL(objectUrl);
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target?.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
          return;
        }

        const ratio = Math.min(maxDimension / width, maxDimension / height, 1);
        const targetW = Math.round(width * ratio);
        const targetH = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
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
