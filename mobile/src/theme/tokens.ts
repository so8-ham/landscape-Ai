export const colors = {
  // Core Surfaces
  canvas: "#F7F7F5",
  surface: "#FFFFFF",
  surfaceSubtle: "#F8FAFC",
  surfaceMuted: "#F1F5F9",

  // Borders
  border: "#E5E7EB",
  borderStrong: "#D1D5DB",
  divider: "#F1F5F9",

  // Typography Ink
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#64748B",
  textSubtle: "#94A3B8",

  // Brand Accent (Sovereign Deep Teal)
  primary: "#0F766E",
  primaryPressed: "#115E59",
  primarySoft: "#F0FDFA",
  primaryBorder: "#99F6E4",
  primaryTint: "#CCFBF1",

  // Semantic Risk & Status
  lowText: "#15803D",
  lowBg: "#F0FDF4",
  lowBorder: "#BBF7D0",

  moderateText: "#B45309",
  moderateBg: "#FFFBEB",
  moderateBorder: "#FDE68A",

  highText: "#DC2626",
  highBg: "#FEF2F2",
  highBorder: "#FECACA",

  criticalText: "#991B1B",
  criticalBg: "#FEF2F2",
  criticalBorder: "#FCA5A5",

  // Overlay
  overlay: "rgba(15, 23, 42, 0.4)",
  white: "#FFFFFF",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;

export const typography = {
  fontSize: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 16,
    xl: 18,
    xxl: 22,
    xxxl: 28,
  },
  fontWeight: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
} as const;

export const touchTarget = {
  minHeight: 44,
} as const;
