export const Colors = {
  // Primary palette
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  primaryLight: '#8B84FF',
  primaryGlow: 'rgba(108, 99, 255, 0.3)',

  // Secondary
  secondary: '#00D4AA',
  secondaryDark: '#00B891',
  secondaryGlow: 'rgba(0, 212, 170, 0.3)',

  // Accent
  accent: '#FF6B6B',
  accentGlow: 'rgba(255, 107, 107, 0.3)',

  // Status colors
  success: '#00D4AA',
  warning: '#FFB300',
  error: '#FF4444',
  info: '#2196F3',

  // Background
  background: '#0A0E1A',
  backgroundSecondary: '#0F1526',
  backgroundTertiary: '#141929',
  backgroundCard: '#1A2035',
  backgroundCardAlt: '#1E2640',

  // Surface
  surface: '#1A2035',
  surfaceHigh: '#222A42',
  surfaceHighest: '#2A3352',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0AABF',
  textTertiary: '#6B7589',
  textDisabled: '#404859',

  // Border
  border: '#1E2A42',
  borderLight: '#2A3552',

  // Connected/Disconnected states
  connected: '#00D4AA',
  disconnected: '#FF4444',
  connecting: '#FFB300',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#6C63FF', '#5A52D5'] as string[],
  gradientSuccess: ['#00D4AA', '#00B891'] as string[],
  gradientDanger: ['#FF6B6B', '#FF4444'] as string[],
  gradientCard: ['#1A2035', '#141929'] as string[],
  gradientBackground: ['#0A0E1A', '#0F1526'] as string[],
  gradientShield: ['#6C63FF', '#00D4AA'] as string[],
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const Typography = {
  // Font families
  fontRegular: 'System',
  fontMedium: 'System',
  fontBold: 'System',

  // Font sizes
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 40,
    hero: 52,
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font weights
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  primary: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  success: {
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Animation = {
  fast: 200,
  normal: 300,
  slow: 500,
  verySlow: 800,
};
