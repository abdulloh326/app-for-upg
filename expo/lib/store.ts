import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { STEPS, type Build } from "./builder";
import { product, type CategoryId, type Purpose } from "./catalog";
import type { Lang } from "./i18n";
import { totals, unitPrice, type CountryId, type Currency, type Line, type Totals } from "./pricing";

export type OrderStatus = "received" | "packing" | "shipped" | "delivered" | "cancelled";
export const TRACK: OrderStatus[] = ["received", "packing", "shipped", "delivered"];
export type Payment = "cash" | "card" | "parts";
export type Contact = { name: string; phone: string; address: string };
export type Order = {
  id: string;
  at: number;
  lines: (Line & { price: number })[];
  totals: Totals;
  status: OrderStatus;
  contact: Contact;
  pickup: boolean;
  payment: Payment;
  country: CountryId;
  sample?: boolean;
};
export type Sort = "popular" | "new" | "cheap" | "expensive" | "rating" | "discount";
export type Filter = {
  cat: CategoryId | "all";
  purpose: Purpose | null;
  q: string;
  sort: Sort;
  brands: string[];
  /** 0 any, 1 under $300, 2 $300–1000, 3 over $1000. */
  price: 0 | 1 | 2 | 3;
  inStock: boolean;
  topRated: boolean;
};

export const emptyFilter: Filter = { cat: "all", purpose: null, q: "", sort: "popular", brands: [], price: 0, inStock: false, topRated: false };

type State = {
  lang: Lang;
  currency: Currency;
  country: CountryId;
  theme: "dark" | "light";
  cart: Line[];
  promo: string;
  favorites: string[];
  orders: Order[];
  build: Build;
  /** Units sold per product on this phone, taken off the catalog stock. */
  sold: Record<string, number>;
  contact: Contact;
  filter: Filter;
};

const DAY = 86400000;
const line = (id: string, qty = 1, variant = 0) => ({ id, qty, variant, price: unitPrice(id, variant) });

function sampleOrders(): Order[] {
  const contact = { name: "Namuna", phone: "", address: "" };
  const a = [line("m1"), line("ms1")], b = [line("s1", 2)];
  return [
    { id: "UPG-204817", at: Date.now() - 2 * DAY, lines: a, totals: totals(a, "", "UZ"), status: "shipped", contact, pickup: false, payment: "cash", country: "UZ", sample: true },
    { id: "UPG-198342", at: Date.now() - 19 * DAY, lines: b, totals: totals(b, "UPG10", "UZ", true), status: "delivered", contact, pickup: true, payment: "card", country: "UZ", sample: true },
  ];
}

let state: State = {
  lang: "uz", currency: "UZS", country: "UZ", theme: "dark",
  cart: [], promo: "", favorites: ["g2", "v2"], orders: sampleOrders(), build: {}, sold: {},
  contact: { name: "", phone: "", address: "" }, filter: emptyFilter,
};

const KEY = "upg.v1";
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
  const { filter: _, ...saved } = state;
  AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
}

// Saved state replaces the defaults once storage answers; until then the screens draw with the defaults.
AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    state = { ...state, ...(JSON.parse(raw) as Partial<State>), filter: state.filter };
    listeners.forEach((l) => l());
  })
  .catch(() => {});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}
export const getState = () => state;

export const stockOf = (id: string, sold: Record<string, number> = state.sold) => Math.max(0, (product(id)?.stock ?? 0) - (sold[id] ?? 0));
export const cartCount = (cart: Line[]) => cart.reduce((n, l) => n + l.qty, 0);

export const actions = {
  setLang: (lang: Lang) => set({ lang }),
  setCurrency: (currency: Currency) => set({ currency }),
  setCountry: (country: CountryId) => set({ country }),
  setTheme: (theme: "dark" | "light") => set({ theme }),
  setContact: (contact: Contact) => set({ contact }),
  setFilter: (patch: Partial<Filter>) => set({ filter: { ...state.filter, ...patch } }),
  /** Opens the catalog on one category or purpose with every other filter cleared. */
  browse: (patch: Partial<Filter>) => set({ filter: { ...emptyFilter, ...patch } }),
  setPromo: (promo: string) => set({ promo }),

  toggleFavorite: (id: string) =>
    set({ favorites: state.favorites.includes(id) ? state.favorites.filter((f) => f !== id) : [id, ...state.favorites] }),

  /** Adds to the cart up to the stock; returns false when no more is in stock. */
  add(id: string, variant = 0, qty = 1): boolean {
    const inCart = state.cart.filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0);
    if (inCart + qty > stockOf(id)) return false;
    const i = state.cart.findIndex((l) => l.id === id && l.variant === variant);
    const cart = i < 0 ? [...state.cart, { id, variant, qty }] : state.cart.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
    set({ cart });
    return true;
  },
  setQty(l: Line, qty: number): boolean {
    const others = state.cart.filter((x) => x.id === l.id && x.variant !== l.variant).reduce((n, x) => n + x.qty, 0);
    if (qty < 1 || others + qty > stockOf(l.id)) return false;
    set({ cart: state.cart.map((x) => (x.id === l.id && x.variant === l.variant ? { ...x, qty } : x)) });
    return true;
  },
  removeLine: (l: Line) => set({ cart: state.cart.filter((x) => !(x.id === l.id && x.variant === l.variant)) }),
  restoreCart: (cart: Line[]) => set({ cart }),

  setBuild: (build: Build) => set({ build }),
  /** Puts every chosen part in the cart; returns false when one is out of stock. */
  addBuild(): boolean {
    const ids = STEPS.map((s) => state.build[s]).filter((id): id is string => !!id);
    if (ids.some((id) => state.cart.filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0) + 1 > stockOf(id))) return false;
    ids.forEach((id) => actions.add(id));
    return true;
  },

  /** Creates the order, takes its units off the stock and empties the cart. Returns null when an item sold out. */
  placeOrder(pickup: boolean, payment: Payment): Order | null {
    if (state.cart.length === 0 || state.cart.some((l) => l.qty > stockOf(l.id))) return null;
    const sold = { ...state.sold };
    state.cart.forEach((l) => (sold[l.id] = (sold[l.id] ?? 0) + l.qty));
    const order: Order = {
      id: `UPG-${Math.floor(100000 + Math.random() * 900000)}`,
      at: Date.now(),
      lines: state.cart.map((l) => ({ ...l, price: unitPrice(l.id, l.variant) })),
      totals: totals(state.cart, state.promo, state.country, pickup),
      status: "received", contact: state.contact, pickup, payment, country: state.country,
    };
    set({ orders: [order, ...state.orders], sold, cart: [], promo: "" });
    return order;
  },
  /** Cancels an order that has not shipped and returns its units to the stock; `undo` reverses it. */
  setCancelled(id: string, cancelled: boolean) {
    const order = state.orders.find((o) => o.id === id);
    if (!order) return;
    const sold = { ...state.sold };
    if (!order.sample) order.lines.forEach((l) => (sold[l.id] = Math.max(0, (sold[l.id] ?? 0) + (cancelled ? -l.qty : l.qty))));
    set({ sold, orders: state.orders.map((o) => (o.id === id ? { ...o, status: cancelled ? "cancelled" : "received" } : o)) });
  },
  clearSamples: () => set({ orders: state.orders.filter((o) => !o.sample) }),
};
