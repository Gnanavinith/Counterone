export const colors = {
  primaryNavy: '#172554',
  royalBlue: '#2563EB',
  brightBlue: '#3B82F6',
  softIndigo: '#818CF8',

  background: '#F5F7FB',
  screenWhite: '#FFFFFF',
  surface: '#FFFFFF',
  border: '#E5E7EB',

  heading: '#111827',
  body: '#4B5563',
  muted: '#9CA3AF',

  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
  info: '#0284C7',

  primaryLight: '#EFF6FF',
  indigoLight: '#EEF2FF',
  successLight: '#F0FDF4',
  warningLight: '#FFFBEB',
  dangerLight: '#FEF2F2',
};

export const typography = {
  dashboardTitle: { fontSize: 28, fontWeight: '700', lineHeight: 34, color: colors.heading },
  pageTitle:      { fontSize: 24, fontWeight: '600', lineHeight: 30, color: colors.heading },
  sectionTitle:   { fontSize: 18, fontWeight: '600', lineHeight: 24, color: colors.heading },
  cardTitle:      { fontSize: 16, fontWeight: '600', lineHeight: 22, color: colors.heading },
  body:           { fontSize: 14, fontWeight: '400', lineHeight: 20, color: colors.body },
  button:         { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  input:          { fontSize: 14, fontWeight: '400', lineHeight: 20, color: colors.heading },
  tableContent:   { fontSize: 13, fontWeight: '400', lineHeight: 18, color: colors.body },
  tableHeader:    { fontSize: 12, fontWeight: '600', lineHeight: 16, color: colors.muted },
  label:          { fontSize: 12, fontWeight: '500', lineHeight: 16, color: colors.heading },
  helper:         { fontSize: 12, fontWeight: '400', lineHeight: 16, color: colors.muted },
};

export const metrics = {
  cardRadius: 12,
  controlRadius: 8,
  inputHeight: 50,      // 48–52px mobile spec
  buttonHeight: 48,     // 48px minimum touch target
  spacingUnit: 4,
};

export const tabularStyle = {
  fontVariant: ['tabular-nums'],
};
