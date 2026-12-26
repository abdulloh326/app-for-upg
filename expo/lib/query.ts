import { PRODUCTS, discountPct, type Product } from "./catalog";
import type { Filter } from "./store";

const PRICE: Record<Filter["price"], [number, number]> = { 0: [0, Infinity], 1: [0, 300], 2: [300, 1000], 3: [1000, Infinity] };
export const PRICE_BOUNDS = PRICE;

/** The catalog under a filter, sorted. `stock` gives the units left of a product. */
export function runFilter(f: Filter, stock: (id: string) => number): Product[] {
  const q = f.q.trim().toLowerCase();
  const [min, max] = PRICE[f.price];
  const list = PRODUCTS.filter(
    (p) =>
      (f.cat === "all" || p.cat === f.cat) &&
      (!f.purpose || p.purposes.includes(f.purpose)) &&
      (!q || `${p.brand} ${p.name} ${p.specs.join(" ")}`.toLowerCase().includes(q)) &&
      (f.brands.length === 0 || f.brands.includes(p.brand)) &&
      p.price >= min && p.price < max &&
      (!f.inStock || stock(p.id) > 0) &&
      (!f.topRated || p.rating >= 4.7),
  );
  const hit = (p: Product) => (p.badges.includes("hit") ? 1 : 0);
  const fresh = (p: Product) => (p.badges.includes("new") ? 1 : 0);
  const by: Record<Filter["sort"], (a: Product, b: Product) => number> = {
    popular: (a, b) => hit(b) - hit(a) || b.rating - a.rating,
    new: (a, b) => fresh(b) - fresh(a) || b.rating - a.rating,
    cheap: (a, b) => a.price - b.price,
    expensive: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    discount: (a, b) => discountPct(b) - discountPct(a) || b.rating - a.rating,
  };
  return [...list].sort(by[f.sort]);
}

export const activeFilters = (f: Filter) => f.brands.length + (f.price ? 1 : 0) + (f.inStock ? 1 : 0) + (f.topRated ? 1 : 0) + (f.sort !== "popular" ? 1 : 0);
