import { SymbolView, type SFSymbol, type AndroidSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, Text, View, type TextProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { money } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { mono, useThemeColors, type ThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const variants = {
  body: "text-[17px] leading-[22px] text-foreground",
  sub: "text-[15px] leading-[20px] text-foreground",
  cap: "text-[13px] leading-[18px] text-muted-foreground",
  section: "font-display text-[17px] leading-[24px] text-foreground",
  h: "font-display text-[22px] leading-[30px] text-foreground",
  title: "font-display text-[28px] leading-[36px] text-foreground",
};

export function T({ v = "body", className, ...props }: TextProps & { v?: keyof typeof variants }) {
  return <Text className={cn(variants[v], className)} {...props} />;
}

/** A reading off the box's sticker: set in the mono face. */
export function Spec({ className, style, ...props }: TextProps) {
  return <Text className={cn("text-[13px] leading-[18px] text-muted-foreground", className)} style={[{ fontFamily: mono }, style]} {...props} />;
}

export function Icon({ name, size = 22, color, android }: { name: SFSymbol; size?: number; color?: keyof ThemeColors; android?: AndroidSymbol }) {
  const c = useThemeColors();
  return <SymbolView {...symbolProps(name, android ? { android } : {})} size={size} tintColor={c[color ?? "foreground"]} />;
}

export function PrimaryButton({ label, onPress, disabled, className }: { label: string; onPress: () => void; disabled?: boolean; className?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn("min-h-[52px] items-center justify-center rounded-control bg-brand px-inset active:bg-brand-pressed", disabled && "opacity-40", className)}
    >
      <Text className="text-center text-[19px] font-bold leading-[24px] text-white">{label}</Text>
    </Pressable>
  );
}

export function QuietButton({ label, onPress, danger, className }: { label: string; onPress: () => void; danger?: boolean; className?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className={cn("min-h-[48px] items-center justify-center rounded-control bg-secondary px-inset active:opacity-70", className)}>
      <Text className={cn("text-center text-[17px] font-semibold leading-[22px]", danger ? "text-destructive" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, color, android, filled }: { name: SFSymbol; label: string; onPress: () => void; color?: keyof ThemeColors; android?: AndroidSymbol; filled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="h-[44px] w-[44px] items-center justify-center active:opacity-60">
      <View className={cn("h-[36px] w-[36px] items-center justify-center rounded-full", filled && "bg-secondary")}>
        <Icon name={name} size={20} color={color} android={android} />
      </View>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      className={cn("min-h-[44px] flex-row items-center justify-center gap-stack rounded-full px-[16px] active:opacity-70", selected ? "bg-brand" : "bg-secondary")}
    >
      {icon}
      <Text className={cn("text-[15px] leading-[20px]", selected ? "font-bold text-white" : "font-medium text-foreground")}>{label}</Text>
    </Pressable>
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between px-inset">
      <T v="section" accessibilityRole="header" className="flex-1">{title}</T>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} className="min-h-[44px] justify-center pl-inset active:opacity-60">
          <Text className="text-[15px] font-semibold leading-[20px] text-primary">{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Padding for a tab screen's scroll content, per platform (the native tab bars inset iOS content themselves). */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { top: 0, bottom: 16 };
  if (Platform.OS === "android") return { top: insets.top, bottom: 16 };
  return { top: insets.top, bottom: clearance + 8 };
}

/** A price in the chosen currency: the figure large, its unit small on the same baseline. */
export function Price({ usd, size = 17 }: { usd: number; size?: 17 | 22 | 28 }) {
  const currency = useStore((s) => s.currency);
  const full = money(usd, currency);
  const cut = currency === "USD" ? -1 : full.lastIndexOf(" ");
  const figure = cut < 0 ? full : full.slice(0, cut);
  return (
    <View className="flex-row items-baseline" accessible accessibilityLabel={full}>
      <Text className="font-bold text-primary" style={{ fontSize: size, lineHeight: Math.round(size * 1.25), fontVariant: ["tabular-nums"] }}>{figure}</Text>
      {cut < 0 ? null : <Text className="font-semibold text-primary" style={{ fontSize: size >= 22 ? 15 : 13, lineHeight: Math.round(size * 1.25) }}> {full.slice(cut + 1)}</Text>}
    </View>
  );
}
