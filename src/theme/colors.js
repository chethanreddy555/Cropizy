// ─────────────────────────────────────────
//  CROPIZY — Design System & Color Palette
// ─────────────────────────────────────────

export const COLORS = {
  // ── Primary Green ──────────────────────
  primary:      '#1A6B3C',
  primaryDark:  '#0F4526',
  primaryMid:   '#2E9B5F',
  primaryLight: '#E6F4ED',
  primaryFaint: '#F0FAF4',

  // ── Accent Orange (CTAs, highlights) ──
  accent:       '#E8611A',
  accentLight:  '#FFF0E8',
  accentMid:    '#FF8042',

  // ── Gold (verified, premium badges) ───
  gold:         '#F0A500',
  goldLight:    '#FFF8E6',

  // ── Backgrounds ───────────────────────
  bg:           '#F3F7F3',
  white:        '#FFFFFF',
  card:         '#FFFFFF',

  // ── Text ──────────────────────────────
  textDark:     '#0F2419',
  textMid:      '#3D6B4F',
  textLight:    '#7A9E85',
  textFaint:    '#B8D4C0',

  // ── Borders ───────────────────────────
  border:       '#DFF0E5',
  borderMid:    '#C5DFD0',

  // ── Status ────────────────────────────
  success:      '#16A34A',
  warning:      '#D97706',
  error:        '#DC2626',
  info:         '#2563EB',

  // ── Mode Tiles ────────────────────────
  cropBg:       '#E8F5EE',
  cropBorder:   '#B8DFC8',
  livestockBg:  '#FFF4E8',
  livestockBorder: '#FFD4A8',
  transportBg:  '#EBF3FF',
  transportBorder: '#BFDBFE',
  requestBg:    '#FFF0F5',
  requestBorder:'#FBCFE8',
};

export const FONTS = {
  xs:   11,
  sm:   13,
  md:   15,
  lg:   17,
  xl:   20,
  xxl:  24,
  xxxl: 30,
};

export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#0F4526',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F4526',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0F4526',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 8,
  },
};
