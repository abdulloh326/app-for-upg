import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

// For what a machine prints: spec readings, order numbers.
export const mono = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, Menlo, Consolas, monospace" });

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f8fafc",
    foreground: "#0f172a",
    card: "#ffffff",
    cardForeground: "#0f172a",
    primary: "#c92a75",
    primaryForeground: "#ffffff",
    secondary: "#eef2f7",
    secondaryForeground: "#0f172a",
    muted: "#e9eef5",
    mutedForeground: "#475569",
    destructive: "#dc2626",
    destructiveForeground: "#ffffff",
    border: "#e2e8f0",
    input: "#e9eef5",
    gold: "#856404",
    success: "#15803d",
    warning: "#b45309",
    glow: "#fbe1ee",
  },
  dark: {
    background: "#080b14",
    foreground: "#f1f5f9",
    card: "#111827",
    cardForeground: "#f1f5f9",
    primary: "#e83e8c",
    primaryForeground: "#ffffff",
    secondary: "#1a2233",
    secondaryForeground: "#f1f5f9",
    muted: "#1a2233",
    mutedForeground: "#94a3b8",
    destructive: "#ef4444",
    destructiveForeground: "#ffffff",
    border: "#243049",
    input: "#1a2233",
    gold: "#d4af37",
    success: "#22c55e",
    warning: "#f59e0b",
    glow: "#2a0f26",
  },
} as const;

// UPG's idea: a component box under magenta LED light at night; the brand fill is the same in both appearances.
export const brand = { fill: "#e83e8c", pressed: "#c92a75" } as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
