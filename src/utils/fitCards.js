/**
 * ============================================================================
 * SCHEDULE CARD AUTO-FIT ENGINE (src/utils/fitCards.js)
 * Shared by the live phone preview AND the 1080x2412 export clone so both always
 * choose the exact same density + scale (true What-You-See-Is-What-You-Get).
 *
 * Strategy: instead of shrinking everything uniformly (tiny unreadable text), first
 * tighten spacing in steps (normal -> snug -> compact -> ultra), then apply a final
 * gentle scale only if the schedule still doesn't fit above the lock-screen buttons.
 * ============================================================================
 */

export const DENSITY_LEVELS = [
  { id: 'normal', font: 1 },
  { id: 'snug', font: 0.96 },
  { id: 'compact', font: 0.9 },
  { id: 'ultra', font: 0.84 },
];

const MIN_SCALE = 0.55;

export function fitCardsToBody({ bodyEl, cardsEl, offsetX = 0, offsetY = 0, minLevel = 'normal' }) {
  if (!bodyEl || !cardsEl) return { density: 'normal', scale: 1 };

  const bodyStyle = window.getComputedStyle(bodyEl);
  const padBottom = parseFloat(bodyStyle.paddingBottom) || 0;
  const available = bodyEl.clientHeight - padBottom - Math.max(0, offsetY);

  // Measure unscaled natural height for every density level
  cardsEl.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1)`;

  const startIdx = Math.max(0, DENSITY_LEVELS.findIndex((l) => l.id === minLevel));
  const candidates = [];
  for (let i = startIdx; i < DENSITY_LEVELS.length; i++) {
    const level = DENSITY_LEVELS[i];
    cardsEl.setAttribute('data-density', level.id);
    const natural = cardsEl.scrollHeight;
    const need = natural > 0 && available > 80 ? Math.min(1, available / natural) : 1;
    candidates.push({ level, need, effective: level.font * need });
    // Perfect fit with comfortable spacing — no need to tighten further
    if (need >= 0.999) break;
  }

  // Pick the most legible option (largest effective text size); prefer looser spacing on ties
  let best = candidates[0];
  for (const c of candidates) {
    if (c.effective > best.effective + 0.025) best = c;
  }

  cardsEl.setAttribute('data-density', best.level.id);
  const scale = best.need >= 0.999 ? 1 : Math.max(MIN_SCALE, Math.min(1, best.need * 0.985));
  cardsEl.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;

  return { density: best.level.id, scale };
}
