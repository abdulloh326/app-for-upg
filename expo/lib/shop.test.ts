import { expect, test } from "bun:test";

import { PRESETS, STEPS, requiredWatts, whyNot, type Build } from "./builder";
import { PRODUCTS, product } from "./catalog";
import { money, totals } from "./pricing";

const p = (id: string) => product(id)!;

test("the catalog holds at least 48 products", () => {
  expect(PRODUCTS.length).toBeGreaterThanOrEqual(48);
});

test("promo code UPG10 takes 10% off the goods", () => {
  const t = totals([{ id: "c1", variant: 0, qty: 2 }], " upg10 ", "UZ");
  expect(t.subtotal).toBe(438);
  expect(t.discount).toBe(43.8);
  expect(t.total).toBe(438 - 43.8 + 3);
  expect(totals([{ id: "c1", variant: 0, qty: 2 }], "NOPE", "UZ").discount).toBe(0);
});

test("pickup has no delivery cost", () => {
  expect(totals([{ id: "c1", variant: 0, qty: 1 }], "", "DE", true).delivery).toBe(0);
  expect(totals([{ id: "c1", variant: 0, qty: 1 }], "", "DE").delivery).toBe(35);
});

test("CPU socket must match the motherboard", () => {
  expect(whyNot("motherboard", p("b3"), { cpu: "c1" })?.key).toBe("why.socket");
  expect(whyNot("motherboard", p("b1"), { cpu: "c1" })).toBeNull();
});

test("cooler must support the socket and fit the case height", () => {
  expect(whyNot("cooler", p("q3"), { cpu: "c3" })?.key).toBe("why.coolerSocket");
  expect(whyNot("case", p("k1"), { cooler: "q2" })?.key).toBe("why.coolerHeight");
  expect(whyNot("case", p("k2"), { cooler: "q2" })).toBeNull();
});

test("RAM type must match the motherboard", () => {
  expect(whyNot("ram", p("r2"), { motherboard: "b1" })?.key).toBe("why.ram");
});

test("motherboard form factor and GPU length must fit the case", () => {
  expect(whyNot("case", p("k3"), { motherboard: "b2" })?.key).toBe("why.form");
  expect(whyNot("case", p("k3"), { gpu: "v3" })?.key).toBe("why.gpuLength");
});

test("power supply covers the estimated load plus 30%", () => {
  const b: Build = { cpu: "c2", gpu: "v3" };
  expect(requiredWatts(b)).toBe(Math.ceil((60 + 250 + 450) * 1.3));
  expect(whyNot("psu", p("p2"), b)?.key).toBe("why.psu");
  expect(whyNot("psu", p("p3"), b)).toBeNull();
});

test("every preset is a complete, compatible build", () => {
  for (const build of Object.values(PRESETS))
    for (const s of STEPS) {
      const { [s]: _, ...rest } = build;
      expect(whyNot(s, p(build[s]!), rest)).toBeNull();
    }
});

test("prices are grouped per currency", () => {
  expect(money(1499, "USD")).toBe("$1,499");
  expect(money(100, "UZS")).toBe("1 280 000 so'm");
});
