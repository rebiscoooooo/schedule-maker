export const STORAGE_KEY = 'schedule_maker_v3_data';
export const SETTINGS_KEY = 'schedule_maker_v3_settings';
export const CUSTOM_THEMES_KEY = 'schedule_maker_v3_custom_themes';
export const USER_PRESETS_KEY = 'schedule_maker_v3_user_presets';

export const DAYS_OF_WEEK = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

// iOS lock-screen clock + date + widget row occupies the top of the wallpaper (~0–178px of 804).
// The schedule header is never allowed above this line so it can never overlap the clock.
export const CLOCK_SAFE_TOP = 180;

export const TINT_COLORS = {
  midnight: [2, 6, 23],
  plum: [30, 8, 48],
  forest: [2, 26, 20],
  rose: [36, 8, 20],
  crystal: [241, 245, 249],
};

export const TINT_SWATCHES = [
  { id: 'midnight', hex: '#020617', bg: '#020617', label: 'Midnight Slate' },
  { id: 'plum', hex: '#1e0830', bg: '#1e0830', label: 'Cosmic Plum' },
  { id: 'forest', hex: '#021a14', bg: '#021a14', label: 'Emerald Forest' },
  { id: 'rose', hex: '#240814', bg: '#240814', label: 'Noir Rose' },
  { id: 'crystal', hex: '#f1f5f9', bg: '#f1f5f9', label: 'Frosted Ice' },
];

export const GLOW_OPTIONS = [
  { id: 'default', label: 'None', borderClass: 'border-white/15', accent: null },
  { id: 'crystal', label: 'Specular', borderClass: 'border-white/40', accent: '#ffffff' },
  { id: 'cyan', label: 'Ocean', borderClass: 'border-sky-400/40', accent: '#38bdf8' },
  { id: 'violet', label: 'Iris', borderClass: 'border-purple-400/40', accent: '#c084fc' },
  { id: 'emerald', label: 'Jade', borderClass: 'border-emerald-400/40', accent: '#34d399' },
  { id: 'rose', label: 'Blush', borderClass: 'border-rose-400/40', accent: '#fb7185' },
  { id: 'gold', label: 'Amber', borderClass: 'border-amber-400/40', accent: '#f59e0b' },
];

export const CARD_STYLE_PRESETS = [
  {
    id: 'liquid-glass',
    name: 'Classic Liquid Glass',
    subtitle: 'Refractive iOS sheen',
    values: {
      cardOpacity: 52,
      cardBlur: 28,
      cardTintColor: '#111a2e',
      cardBorderOpacity: 20,
      cardBorderThickness: 1,
      cardBorderColor: '#ffffff',
      cardSpecularIntensity: 38,
      cardInnerGlow: 18,
      cardOuterGlow: 0,
      cardShadowIntensity: 34,
      cardRadius: 20,
      cardSurfaceBrightness: 105,
    },
  },
  {
    id: 'ultra-transparent',
    name: 'Ultra Transparent',
    subtitle: 'Airy crystal veil',
    values: {
      cardOpacity: 16,
      cardBlur: 18,
      cardTintColor: '#ffffff',
      cardBorderOpacity: 28,
      cardBorderThickness: 1,
      cardBorderColor: '#ffffff',
      cardSpecularIntensity: 48,
      cardInnerGlow: 24,
      cardOuterGlow: 0,
      cardShadowIntensity: 20,
      cardRadius: 22,
      cardSurfaceBrightness: 112,
    },
  },
  {
    id: 'frosted-crystal',
    name: 'Frosted Crystal',
    subtitle: 'Deep matte refraction',
    values: {
      cardOpacity: 40,
      cardBlur: 38,
      cardTintColor: '#1e293b',
      cardBorderOpacity: 32,
      cardBorderThickness: 1,
      cardBorderColor: '#ffffff',
      cardSpecularIntensity: 55,
      cardInnerGlow: 28,
      cardOuterGlow: 10,
      cardShadowIntensity: 38,
      cardRadius: 20,
      cardSurfaceBrightness: 115,
    },
  },
  {
    id: 'dark-amoled',
    name: 'Dark AMOLED Glass',
    subtitle: 'Obsidian contrast',
    values: {
      cardOpacity: 84,
      cardBlur: 16,
      cardTintColor: '#05070c',
      cardBorderOpacity: 10,
      cardBorderThickness: 1,
      cardBorderColor: '#ffffff',
      cardSpecularIntensity: 14,
      cardInnerGlow: 6,
      cardOuterGlow: 0,
      cardShadowIntensity: 50,
      cardRadius: 16,
      cardSurfaceBrightness: 95,
    },
  },
  {
    id: 'soft-gradient',
    name: 'Soft Gradient Glass',
    subtitle: 'Luminous dual-tone',
    values: {
      cardOpacity: 58,
      cardBlur: 26,
      cardTintColor: '#182442',
      cardTintColor2: '#0c1324',
      cardBorderOpacity: 22,
      cardBorderThickness: 1,
      cardBorderColor: '#dbeafe',
      cardSpecularIntensity: 42,
      cardInnerGlow: 20,
      cardOuterGlow: 8,
      cardShadowIntensity: 32,
      cardRadius: 22,
      cardSurfaceBrightness: 108,
    },
  },
  {
    id: 'minimal-solid',
    name: 'Minimalist Solid',
    subtitle: 'Crisp opaque card',
    values: {
      cardOpacity: 96,
      cardBlur: 0,
      cardTintColor: '#101521',
      cardBorderOpacity: 12,
      cardBorderThickness: 1,
      cardBorderColor: '#ffffff',
      cardSpecularIntensity: 6,
      cardInnerGlow: 0,
      cardOuterGlow: 0,
      cardShadowIntensity: 28,
      cardRadius: 14,
      cardSurfaceBrightness: 100,
    },
  },
];

export const FONT_OPTIONS = [
  { label: 'SF Pro / Inter', value: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif" },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Cinzel Serif', value: "'Cinzel', serif" },
  { label: 'Great Vibes Script', value: "'Great Vibes', cursive" },
  { label: 'Alex Brush Script', value: "'Alex Brush', cursive" },
  { label: 'Playfair Display', value: "'Playfair Display', serif" },
  { label: 'Cormorant Garamond', value: "'Cormorant Garamond', serif" },
  { label: 'Montserrat', value: "'Montserrat', sans-serif" },
  { label: 'Outfit Rounded', value: "'Outfit', sans-serif" },
  { label: 'DM Sans', value: "'DM Sans', sans-serif" },
  { label: 'Space Grotesk', value: "'Space Grotesk', sans-serif" },
  { label: 'Poppins', value: "'Poppins', sans-serif" },
  { label: 'JetBrains Mono', value: "'JetBrains Mono', monospace" },
];

export const TYPOGRAPHY_PRESETS = [
  {
    id: 'classic-editorial',
    name: 'Classic Script',
    preview: 'CLASS Schedule',
    values: {
      headerClassFont: "'Cinzel', serif",
      headerScheduleFont: "'Great Vibes', cursive",
      headerSemesterFont: "'Montserrat', sans-serif",
      subjectFont: "'Plus Jakarta Sans', sans-serif",
      timeFont: "'Plus Jakarta Sans', sans-serif",
      headerClassSize: 30,
      headerScheduleSize: 84,
      headerSemesterSize: 7,
      headerLetterSpacing: 12,
      semesterLetterSpacing: 6,
      headerFontWeight: 900,
    },
  },
  {
    id: 'apple-sf',
    name: 'Apple Modern',
    preview: 'CLASS Schedule',
    values: {
      headerClassFont: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      headerScheduleFont: "'Outfit', sans-serif",
      headerSemesterFont: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      subjectFont: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      timeFont: "'JetBrains Mono', monospace",
      headerClassSize: 18,
      headerScheduleSize: 44,
      headerSemesterSize: 8.5,
      headerLetterSpacing: 8,
      semesterLetterSpacing: 4,
      headerFontWeight: 700,
    },
  },
  {
    id: 'luxury-serif',
    name: 'Editorial Serif',
    preview: 'CLASS Schedule',
    values: {
      headerClassFont: "'Cormorant Garamond', serif",
      headerScheduleFont: "'Playfair Display', serif",
      headerSemesterFont: "'Montserrat', sans-serif",
      subjectFont: "'DM Sans', sans-serif",
      timeFont: "'DM Sans', sans-serif",
      headerClassSize: 24,
      headerScheduleSize: 46,
      headerSemesterSize: 7.5,
      headerLetterSpacing: 10,
      semesterLetterSpacing: 5,
      headerFontWeight: 600,
    },
  },
  {
    id: 'soft-calligraphy',
    name: 'Airy Brush',
    preview: 'CLASS Schedule',
    values: {
      headerClassFont: "'Montserrat', sans-serif",
      headerScheduleFont: "'Alex Brush', cursive",
      headerSemesterFont: "'Poppins', sans-serif",
      subjectFont: "'Outfit', sans-serif",
      timeFont: "'Outfit', sans-serif",
      headerClassSize: 22,
      headerScheduleSize: 76,
      headerSemesterSize: 7.5,
      headerLetterSpacing: 10,
      semesterLetterSpacing: 5,
      headerFontWeight: 700,
    },
  },
  {
    id: 'tech-mono',
    name: 'Spatial Mono',
    preview: 'CLASS Schedule',
    values: {
      headerClassFont: "'Space Grotesk', sans-serif",
      headerScheduleFont: "'Space Grotesk', sans-serif",
      headerSemesterFont: "'JetBrains Mono', monospace",
      subjectFont: "'Space Grotesk', sans-serif",
      timeFont: "'JetBrains Mono', monospace",
      headerClassSize: 17,
      headerScheduleSize: 42,
      headerSemesterSize: 8,
      headerLetterSpacing: 9,
      semesterLetterSpacing: 3,
      headerFontWeight: 700,
    },
  },
];

export const GRADIENT_PRESETS = [
  { id: 'ios-sky', name: 'Liquid Sky', type: 'linear', angle: 155, c1: '#1d3b72', c2: '#0e1b38', c3: '#050814' },
  { id: 'apple-dusk', name: 'Sequoia Dusk', type: 'linear', angle: 165, c1: '#3b2439', c2: '#1b2238', c3: '#090e1a' },
  { id: 'arctic', name: 'Arctic Mist', type: 'linear', angle: 160, c1: '#dbeafe', c2: '#bfdbfe', c3: '#93c5fd' },
  { id: 'emerald-sea', name: 'Deep Lagoon', type: 'radial', angle: 145, c1: '#0d4a4c', c2: '#082436', c3: '#030a14' },
  { id: 'peach-haze', name: 'Warm Quartz', type: 'linear', angle: 150, c1: '#522238', c2: '#291a36', c3: '#0c0b1a' },
  { id: 'titanium', name: 'Titanium Silk', type: 'radial', angle: 145, c1: '#2e3440', c2: '#161922', c3: '#07080c' },
];

export const CLOCK_STYLES = [
  { id: 'ios-bold', label: 'SF Bold' },
  { id: 'ios-light', label: 'SF Light' },
  { id: 'ios-rounded', label: 'Rounded' },
  { id: 'ios-serif', label: 'Editorial' },
  { id: 'minimal', label: 'Mono' },
];

export const DYNAMIC_ISLAND_STYLES = [
  { id: 'standard', label: 'Standard' },
  { id: 'minimal', label: 'Compact' },
  { id: 'pill-glow', label: 'Luminous' },
  { id: 'hidden', label: 'Hidden' },
];

export const DECORATIVE_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'subtle-divider', label: 'Luminous Divider' },
  { id: 'glass-pill-tag', label: 'Glass Tag Pill' },
  { id: 'ambient-stars', label: 'Subtle Sparkles' },
  { id: 'corner-frame', label: 'Refractive Frame' },
];

export const DEFAULT_SETTINGS = {
  // App Shell & Preview Settings
  appAppearance: 'dark', // 'dark' | 'light'
  previewScale: 100, // 75 | 85 | 100
  showClockOverlay: false,
  clockStyle: 'ios-bold',
  clockColor: '#ffffff',
  clockOpacity: 95,
  dynamicIslandStyle: 'standard',
  showSafeZoneGuides: false,

  // Active Theme
  theme: 'obsidian',

  // A. Background Customization
  bgMode: 'theme', // 'theme' | 'solid' | 'gradient' | 'photo'
  bgSolidColor: '#090d16',
  bgGradientType: 'linear', // 'linear' | 'radial'
  bgGradientAngle: 150,
  bgGradientColor1: '#141f36',
  bgGradientColor2: '#0c1426',
  bgGradientColor3: '#020617',
  bgGradientUse3Stops: true,
  bgGradientRadialPos: '50% 22%',

  // Custom Photo Background (preserved & expanded)
  customBg: null,
  customBgScale: 100,
  customBgPosX: 50,
  customBgPosY: 50,
  customBgBlur: 0,
  bgBrightness: 100,
  bgContrast: 100,
  bgSaturation: 100,
  bgOpacity: 100,

  // Overlays & Texture Effects
  bgOverlayEnabled: false,
  bgOverlayMode: 'dark', // 'dark' | 'light' | 'custom'
  bgOverlayColor: '#020617',
  customBgTintColor: 'midnight',
  customBgOpacity: 0.65,
  bgVignette: 0,
  bgNoise: 0,

  // B. Liquid Glass Customization
  cardStyle: 'liquid-glass',
  cardOpacity: 72,
  cardBlur: 24,
  cardTintColor: '#0e1526',
  cardTintColor2: '#1a2540',
  cardBorderOpacity: 14,
  cardBorderThickness: 1,
  cardBorderColor: '#ffffff',
  cardSpecularIntensity: 26,
  cardInnerGlow: 12,
  cardOuterGlow: 0,
  cardOuterGlowColor: '#38bdf8',
  cardGlow: 'default',
  cardShadowIntensity: 35,
  cardRadius: 18,
  cardSurfaceBrightness: 100,

  // C. Schedule Card Customization
  cardPaddingX: 14,
  cardPaddingY: 10,
  cardSpacing: 8,
  cardLayout: 'classic', // 'classic' | 'compact' | 'stacked' | 'minimal'
  cardTextAlign: 'left', // 'left' | 'center' | 'right'
  dayTitleColor: '#7d8fa6',
  subjectColor: '#ffffff',
  timeColor: '#cbd5e1',
  timeBadgeBg: '#040914',
  timeBadgeOpacity: 65,
  roomColor: '#64748b',
  subjectFontSize: 10,
  timeFontSize: 9,
  roomFontSize: 9,
  dayCardColors: {}, // { MONDAY: '#1a2c4e', ... }

  // D. Typography Customization
  typographyPreset: 'classic-editorial',
  headerClassFont: "'Cinzel', serif",
  headerScheduleFont: "'Great Vibes', cursive",
  headerSemesterFont: "'Montserrat', sans-serif",
  subjectFont: "'Plus Jakarta Sans', sans-serif",
  timeFont: "'Plus Jakarta Sans', sans-serif",
  headerClassSize: 30,
  headerScheduleSize: 84,
  headerSemesterSize: 7.5,
  headerFontWeight: 900,
  subjectFontWeight: 700,
  timeFontWeight: 600,
  headerLetterSpacing: 12,
  semesterLetterSpacing: 6,
  subjectLetterSpacing: 0.3,
  headerTextAlign: 'center', // 'left' | 'center' | 'right'
  headerTextColor: '#ffffff',
  semesterTextColor: '#ffffff',
  textShadowIntensity: 50,

  // E. Wallpaper Elements & Layout
  showHeader: true,
  showHeaderClass: true,
  showHeaderSchedule: true,
  showHeaderSemester: true,
  headerClass: 'CLASS',
  headerSchedule: 'Schedule',
  headerSemester: '2ND SEMESTER AY. 2026-2027',
  headerTopOffset: 190,
  headerOffsetX: 0,
  headerGap: 14,
  cardsOffsetY: 0,
  cardsOffsetX: 0,
  cardsWidthPercent: 93,
  scheduleLayout: 'list', // 'list' | 'two-column' | 'compact-stack'
  showDateLabel: false,
  dateLabelText: '',
  showDayBadgeCount: false,
  decorativeElement: 'none',
  decorativeLabel: 'ACADEMIC SCHEDULE',
  customElements: [],
};

// Section-level defaults for surgical section resets
export const SECTION_DEFAULT_KEYS = {
  background: [
    'bgMode', 'bgSolidColor', 'bgGradientType', 'bgGradientAngle',
    'bgGradientColor1', 'bgGradientColor2', 'bgGradientColor3',
    'bgGradientUse3Stops', 'bgGradientRadialPos',
    'customBgScale', 'customBgPosX', 'customBgPosY', 'customBgBlur',
    'bgBrightness', 'bgContrast', 'bgSaturation', 'bgOpacity',
    'bgOverlayEnabled', 'bgOverlayMode', 'bgOverlayColor',
    'customBgTintColor', 'customBgOpacity', 'bgVignette', 'bgNoise',
  ],
  glass: [
    'cardStyle', 'cardOpacity', 'cardBlur', 'cardTintColor', 'cardTintColor2',
    'cardBorderOpacity', 'cardBorderThickness', 'cardBorderColor',
    'cardSpecularIntensity', 'cardInnerGlow', 'cardOuterGlow',
    'cardOuterGlowColor', 'cardGlow', 'cardShadowIntensity',
    'cardRadius', 'cardSurfaceBrightness',
  ],
  cards: [
    'cardPaddingX', 'cardPaddingY', 'cardSpacing', 'cardLayout',
    'cardTextAlign', 'dayTitleColor', 'subjectColor', 'timeColor',
    'timeBadgeBg', 'timeBadgeOpacity', 'roomColor',
    'subjectFontSize', 'timeFontSize', 'roomFontSize', 'dayCardColors',
  ],
  typography: [
    'typographyPreset', 'headerClassFont', 'headerScheduleFont',
    'headerSemesterFont', 'subjectFont', 'timeFont',
    'headerClassSize', 'headerScheduleSize', 'headerSemesterSize',
    'headerFontWeight', 'subjectFontWeight', 'timeFontWeight',
    'headerLetterSpacing', 'semesterLetterSpacing', 'subjectLetterSpacing',
    'headerTextAlign', 'headerTextColor', 'semesterTextColor',
    'textShadowIntensity',
  ],
  layout: [
    'showHeader', 'showHeaderClass', 'showHeaderSchedule', 'showHeaderSemester',
    'headerClass', 'headerSchedule', 'headerSemester',
    'headerTopOffset', 'headerOffsetX', 'headerGap',
    'cardsOffsetY', 'cardsOffsetX', 'cardsWidthPercent',
    'scheduleLayout', 'showDateLabel', 'dateLabelText',
    'showDayBadgeCount', 'customElements',
  ],
  effects: [
    'bgVignette', 'bgNoise', 'decorativeElement', 'decorativeLabel',
    'cardGlow', 'cardSpecularIntensity', 'cardInnerGlow', 'cardOuterGlow',
  ],
  general: [
    'showClockOverlay', 'clockStyle', 'clockColor', 'clockOpacity',
    'dynamicIslandStyle', 'showSafeZoneGuides', 'previewScale',
  ],
};

export const HD_WALLPAPER_CONFIG = {
  dimensions: {
    width: 1080,
    height: 2412,
    baseWidth: 360,
    baseHeight: 804,
    scale: 3,
    backgroundColor: '#020617',
    outputFileName: 'schedule-lockscreen-1080x2412.png',
  },
};
