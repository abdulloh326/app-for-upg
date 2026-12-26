import { product, VARIANTS } from "./catalog";

export type Currency = "UZS" | "USD" | "EUR" | "RUB";
export type CountryId = "UZ" | "KZ" | "RU" | "TR" | "AE" | "DE" | "US";
export type Line = { id: string; variant: number; qty: number };

/** Demo exchange rates from USD; not live. */
export const RATES: Record<Currency, number> = { USD: 1, UZS: 12800, EUR: 0.92, RUB: 92 };
export const CURRENCIES: Currency[] = ["UZS", "USD", "EUR", "RUB"];

/** Delivery cost in USD and days per country (demo). */
export const COUNTRIES: Record<CountryId, { cost: number; days: string }> = {
  UZ: { cost: 3, days: "1–2" },
  KZ: { cost: 15, days: "3–5" },
  RU: { cost: 20, days: "5–8" },
  TR: { cost: 25, days: "6–9" },
  AE: { cost: 30, days: "6–10" },
  DE: { cost: 35, days: "7–12" },
  US: { cost: 45, days: "8–14" },
};
export const COUNTRY_IDS = Object.keys(COUNTRIES) as CountryId[];

export const PROMO_CODE = "UPG10";
export const PROMO_RATE = 0.1;
export const isPromo = (code: string) => code.trim().toUpperCase() === PROMO_CODE;

const group = (n: number, sep: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

/** A USD amount shown in the chosen currency. */
export function money(usd: number, currency: Currency): string {
  const v = usd * RATES[currency];
  if (currency === "USD") return `$${group(Math.round(v), ",")}`;
  if (currency === "EUR") return `${group(Math.round(v), " ")} €`;
  if (currency === "RUB") return `${group(Math.round(v / 10) * 10, " ")} ₽`;
  return `${group(Math.round(v / 1000) * 1000, " ")} so'm`;
}

export function unitPrice(id: string, variant: number): number {
  const p = product(id);
  return p ? p.price + (VARIANTS[variant]?.add ?? 0) : 0;
}

export type Totals = { subtotal: number; discount: number; delivery: number; total: number };

/** Cart totals in USD: the promo code takes 10% off the goods, pickup has no delivery cost. */
export function totals(lines: Line[], promo: string, country: CountryId, pickup = false): Totals {
  const subtotal = lines.reduce((s, l) => s + unitPrice(l.id, l.variant) * l.qty, 0);
  const discount = isPromo(promo) ? Math.round(subtotal * PROMO_RATE * 100) / 100 : 0;
  const delivery = pickup || lines.length === 0 ? 0 : COUNTRIES[country].cost;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

/** Monthly payment of a demo installment plan without interest. */
export const installment = (usd: number, months: number) => usd / months;
