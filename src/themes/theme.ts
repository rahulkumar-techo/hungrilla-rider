// theme.ts
import { Platform } from "react-native";

export const colors = {
  primary: {
    50: "#FFF5ED",
    100: "#FFE7D2",
    200: "#FFD0A6",
    300: "#FFB070",
    400: "#FF9342",
    500: "#FF6B00",
    600: "#E65F00",
    700: "#C24F00",
    800: "#9C3F00",
    900: "#7A3000",
  },

  secondary: {
    50: "#FFF9E8",
    100: "#FFF0C2",
    200: "#FFE38A",
    300: "#FFD04D",
    400: "#FFC107",
    500: "#FFB300",
    600: "#E6A100",
  },

  success: {
    50: "#ECFDF3",
    100: "#D1FADF",
    500: "#22C55E",
    600: "#16A34A",
  },

  warning: {
    50: "#FFF7ED",
    100: "#FFEDD5",
    500: "#F59E0B",
  },

  danger: {
    50: "#FEF2F2",
    100: "#FEE2E2",
    500: "#EF4444",
    600: "#DC2626",
  },

  info: {
    50: "#EFF6FF",
    100: "#DBEAFE",
    500: "#3B82F6",
    600: "#2563EB",
  },

  background: {
    primary: "#FFF8F2",
    secondary: "#FFF3EA",
    tertiary: "#FFEFE1",
    inverse: "#161616",
  },

  surface: {
    primary: "#FFFFFF",
    secondary: "#FFFDFB",
    elevated: "#FFFFFF",
    pressed: "#FFF8F3",
    disabled: "#F6F6F6",
  },

  text: {
    primary: "#161616",
    secondary: "#5B5B5B",
    tertiary: "#8D8D8D",
    disabled: "#B8B8B8",
    inverse: "#FFFFFF",
    link: "#FF6B00",
  },

  border: {
    light: "#F2E8DE",
    medium: "#E7D8CB",
    strong: "#D2C1B2",
    focus: "#FF6B00",
  },

  overlay: {
    light: "rgba(0,0,0,0.05)",
    medium: "rgba(0,0,0,0.12)",
    dark: "rgba(0,0,0,0.45)",
  },

  rating: "#FFC107",
  favorite: "#EF4444",
  veg: "#22C55E",
  nonVeg: "#EF4444",
  white: "#FFFFFF",
  black: "#000000",
};

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
};

export const radius = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  full: 9999,
};

export const typography = {
  family: {
    regular: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
    medium: Platform.select({ ios: "System", android: "sans-serif-medium", default: "System" }),
    semiBold: Platform.select({ ios: "System", android: "sans-serif-medium", default: "System" }),
    bold: Platform.select({ ios: "System", android: "sans-serif", default: "System" }),
  },


  size: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 32,
    "5xl": 40,
  },

  lineHeight: {
    xs: 14,
    sm: 18,
    md: 20,
    base: 24,
    lg: 28,
    xl: 30,
    "2xl": 34,
    "3xl": 38,
    "4xl": 44,
    "5xl": 50,
  },

  weight: {
    regular: "400",
    medium: "500",
    semiBold: "600",
    bold: "700",
  },
};

export const icon = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 28,
  xl: 36,
  "2xl": 48,
};

export const avatar = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 52,
  xl: 64,
  "2xl": 80,
};

export const button = {
  height: {
    sm: 40,
    md: 48,
    lg: 56,
  },

  radius: 16,
};

export const input = {
  height: 52,
  radius: 16,
};

export const card = {
  radius: 20,
  padding: 16,
};

export const image = {
  restaurant: 180,
  food: 150,
  banner: 220,
};

export const shadow = {
  xs: {
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },

  sm: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  md: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },

  lg: {
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  xl: {
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 20 },
    elevation: 20,
  },
};

export const opacity = {
  disabled: 0.4,
  pressed: 0.75,
  overlay: 0.5,
};

export const animation = {
  fast: 150,
  normal: 250,
  slow: 400,
};

export const zIndex = {
  base: 0,
  card: 10,
  header: 100,
  fab: 500,
  modal: 1000,
  toast: 1100,
  tooltip: 1200,
};

export const layout = {
  screenPadding: 10,
  cardGap: 10,
  sectionGap: 24,
  maxWidth: 600,
};

export const theme = {
  colors,
  spacing,
  radius,
  typography,
  icon,
  avatar,
  button,
  input,
  card,
  image,
  shadow,
  shadows: shadow,
  opacity,
  animation,
  zIndex,
  layout,
} as const;

export type Theme = typeof theme;

/*
Usage guide
| Component       | Tokens                                               |
| --------------- | ---------------------------------------------------- |
| App Background  | `colors.background.primary`                          |
| Card            | `colors.surface.primary` + `shadow.sm` + `radius.lg` |
| Elevated Card   | `surface.elevated` + `shadow.md`                     |
| Button          | `primary.500`                                        |
| Button Pressed  | `primary.600`                                        |
| Button Disabled | `surface.disabled`                                   |
| Input           | `surface.primary` + `border.light`                   |
| Input Focus     | `border.focus`                                       |
| Search Bar      | `background.secondary`                               |
| Restaurant Card | `card.radius` + `shadow.md`                          |
| Product Card    | `card.radius` + `shadow.sm`                          |
| Offer Banner    | Orange gradient                                      |
| Price           | `primary.500` + `typography.family.bold`             |
| Rating          | `colors.rating`                                      |
| Favourite       | `colors.favorite`                                    |
| Divider         | `border.light`                                       |
| Bottom Tab      | `surface.primary`                                    |
| Modal           | `surface.elevated` + `shadow.lg`                     |
| Snackbar        | `text.inverse` on `background.inverse`               |
| Success Badge   | `success.500`                                        |
| Error Badge     | `danger.500`                                         |
| Warning Badge   | `warning.500`                                        |
*/ 