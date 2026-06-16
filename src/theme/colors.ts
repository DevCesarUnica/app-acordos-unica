export const palette = {
  red: {
    50: '#FFF0F0',
    100: '#FFD6D6',
    200: '#FFADAD',
    300: '#FF7575',
    400: '#FF4444',
    500: '#FF0000',
    600: '#CC0000',
    700: '#990000',
    800: '#660000',
    900: '#330000',
  },
  gray: {
    50: '#F9F9F9',
    100: '#F0F0F0',
    200: '#CCCCCC',
    300: '#AAAAAA',
    400: '#888888',
    500: '#666666',
    600: '#444444',
    700: '#333333',
    800: '#1A1A1A',
    900: '#0D0D0D',
  },
  black: '#000000',
  white: '#FFFFFF',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
} as const;

export const lightColors = {
  background: {
    primary: palette.white,
    secondary: palette.gray[50],
    tertiary: palette.gray[100],
    card: palette.white,
    modal: palette.white,
  },
  text: {
    primary: palette.black,
    secondary: palette.gray[600],
    tertiary: palette.gray[400],
    inverse: palette.white,
    accent: palette.red[500],
  },
  border: {
    default: palette.gray[200],
    focus: palette.red[500],
    error: palette.error,
  },
  button: {
    primary: {
      background: palette.red[500],
      text: palette.white,
      pressed: palette.red[600],
    },
    secondary: {
      background: palette.black,
      text: palette.white,
      pressed: palette.gray[700],
    },
    outline: {
      background: 'transparent',
      text: palette.red[500],
      border: palette.red[500],
      pressed: palette.red[50],
    },
    ghost: {
      background: 'transparent',
      text: palette.gray[600],
      pressed: palette.gray[100],
    },
    disabled: {
      background: palette.gray[200],
      text: palette.gray[400],
    },
  },
  status: {
    active: { background: '#DCFCE7', text: '#15803D' },
    completed: { background: '#DBEAFE', text: '#1D4ED8' },
    cancelled: { background: '#FEE2E2', text: '#DC2626' },
    overdue: { background: '#FEF3C7', text: '#D97706' },
    viable: { background: '#DCFCE7', text: '#15803D' },
    not_viable: { background: '#FEE2E2', text: '#DC2626' },
    pending: { background: '#F3F4F6', text: '#6B7280' },
  },
  shadow: {
    color: palette.black,
    opacity: 0.08,
  },
  tabBar: {
    background: palette.white,
    border: palette.gray[200],
    active: palette.red[500],
    inactive: palette.gray[400],
  },
} as const;

export const darkColors = {
  background: {
    primary: palette.black,
    secondary: palette.gray[900],
    tertiary: palette.gray[800],
    card: palette.gray[800],
    modal: palette.gray[800],
  },
  text: {
    primary: palette.white,
    secondary: palette.gray[300],
    tertiary: palette.gray[500],
    inverse: palette.black,
    accent: palette.red[400],
  },
  border: {
    default: palette.gray[700],
    focus: palette.red[400],
    error: palette.error,
  },
  button: {
    primary: {
      background: palette.red[500],
      text: palette.white,
      pressed: palette.red[600],
    },
    secondary: {
      background: palette.white,
      text: palette.black,
      pressed: palette.gray[100],
    },
    outline: {
      background: 'transparent',
      text: palette.red[400],
      border: palette.red[400],
      pressed: palette.gray[800],
    },
    ghost: {
      background: 'transparent',
      text: palette.gray[300],
      pressed: palette.gray[700],
    },
    disabled: {
      background: palette.gray[700],
      text: palette.gray[500],
    },
  },
  status: {
    active: { background: '#14532D', text: '#86EFAC' },
    completed: { background: '#1E3A5F', text: '#93C5FD' },
    cancelled: { background: '#7F1D1D', text: '#FCA5A5' },
    overdue: { background: '#78350F', text: '#FCD34D' },
    viable: { background: '#14532D', text: '#86EFAC' },
    not_viable: { background: '#7F1D1D', text: '#FCA5A5' },
    pending: { background: '#374151', text: '#9CA3AF' },
  },
  shadow: {
    color: palette.black,
    opacity: 0.4,
  },
  tabBar: {
    background: palette.gray[900],
    border: palette.gray[800],
    active: palette.red[400],
    inactive: palette.gray[500],
  },
} as const;

export type ThemeColors = typeof lightColors;
