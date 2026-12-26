import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { brand } from "./theme";

export type TabDef = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol };

// The one tab list both layouts map over; `title` is a translation key.
export const tabs: TabDef[] = [
  { name: "index", title: "tab.shop", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "catalog", title: "tab.catalog", sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" }, md: "grid_view", web: "grid_view" },
  { name: "builder", title: "tab.builder", sf: { default: "cpu", selected: "cpu.fill" }, md: "memory", web: "memory" },
  { name: "cart", title: "tab.cart", sf: { default: "cart", selected: "cart.fill" }, md: "shopping_cart", web: "shopping_cart" },
  { name: "me", title: "tab.me", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = brand.fill;
export const accentTint = "rgba(232,62,140,0.18)";
