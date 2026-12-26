// The shop's shared data: every screen renders products from this one list. Prices are in USD (demo).
export type CategoryId =
  | "laptop" | "gamingpc" | "officepc" | "monitor" | "cpu" | "gpu" | "motherboard" | "ram"
  | "ssd" | "psu" | "case" | "cooler" | "keyboard" | "mouse" | "headset" | "router";

export type Purpose = "gaming" | "study" | "design" | "programming" | "office";
export type Badge = "hit" | "new" | "sale" | "premium";

export type Compat = {
  socket?: string;
  sockets?: string[];
  ramType?: "DDR4" | "DDR5";
  form?: "ATX" | "mATX";
  forms?: string[];
  /** Power drawn (CPU, GPU) or supplied (PSU), in watts. */
  watt?: number;
  /** GPU length in mm. */
  length?: number;
  /** Cooler height in mm. */
  height?: number;
  maxGpu?: number;
  maxCooler?: number;
};

export type Product = {
  id: string;
  cat: CategoryId;
  brand: string;
  name: string;
  price: number;
  old?: number;
  rating: number;
  stock: number;
  specs: string[];
  badges: Badge[];
  purposes: Purpose[];
  compat?: Compat;
};

export const CATEGORIES: CategoryId[] = [
  "laptop", "gamingpc", "officepc", "monitor", "cpu", "gpu", "motherboard", "ram",
  "ssd", "psu", "case", "cooler", "keyboard", "mouse", "headset", "router",
];

export const PURPOSES: Purpose[] = ["gaming", "study", "design", "programming", "office"];

/** Spec label keys per category, in the order of `Product.specs`. */
export const SPEC_KEYS: Record<CategoryId, string[]> = {
  laptop: ["cpu", "gpu", "ram", "storage", "screen"],
  gamingpc: ["cpu", "gpu", "ram", "storage", "psu"],
  officepc: ["cpu", "gpu", "ram", "storage", "psu"],
  monitor: ["size", "panel", "res", "hz", "ports"],
  cpu: ["cores", "socket", "freq", "tdp", "igpu"],
  gpu: ["chip", "vram", "length", "power", "ports"],
  motherboard: ["socket", "chipset", "form", "ramtype", "m2"],
  ram: ["capacity", "ramtype", "freq", "latency", "kit"],
  ssd: ["capacity", "iface", "read", "write", "form"],
  psu: ["power", "cert", "modular", "fan"],
  case: ["form", "maxgpu", "maxcooler", "fans", "panel"],
  cooler: ["ctype", "socket", "height", "tdp", "fan"],
  keyboard: ["ktype", "switch", "layout", "light", "conn"],
  mouse: ["sensor", "dpi", "weight", "buttons", "conn"],
  headset: ["htype", "driver", "mic", "sound", "conn"],
  router: ["wifi", "speed", "bands", "ports", "cover"],
};

type Row = [string, CategoryId, string, string, number, number, number, number, string, string, string, Compat?];

const B: Record<string, Badge> = { h: "hit", n: "new", s: "sale", p: "premium" };
const P: Record<string, Purpose> = { g: "gaming", s: "study", d: "design", p: "programming", o: "office" };

// id, category, brand, name, price, old price (0 = none), rating, stock, specs, badges, purposes, compatibility
const ROWS: Row[] = [
  ["l1", "laptop", "ASUS", "ROG Strix G16", 1499, 1699, 4.8, 7, 'Core i7-13650HX|RTX 4060 8GB|16GB DDR5|1TB SSD|16" 165Hz', "hs", "g"],
  ["l2", "laptop", "Lenovo", "Legion 5 Pro", 1649, 0, 4.7, 4, 'Ryzen 7 7745HX|RTX 4070 8GB|16GB DDR5|1TB SSD|16" 240Hz', "n", "gp"],
  ["l3", "laptop", "Apple", "MacBook Air 13 M3", 1199, 0, 4.9, 12, 'Apple M3|Apple GPU|8GB|256GB SSD|13.6" Retina', "p", "sdp"],
  ["l4", "laptop", "HP", "Pavilion 15", 649, 729, 4.4, 15, 'Core i5-1335U|Iris Xe|16GB DDR4|512GB SSD|15.6" FHD', "s", "so"],
  ["l5", "laptop", "Acer", "Aspire 5", 529, 0, 4.3, 20, 'Ryzen 5 7530U|Radeon|8GB DDR4|512GB SSD|15.6" FHD', "", "so"],
  ["l6", "laptop", "MSI", "Creator Z17", 2499, 0, 4.8, 2, 'Core i9-13900H|RTX 4070 8GB|32GB DDR5|2TB SSD|17" QHD+ 165Hz', "p", "dp"],
  ["g1", "gamingpc", "UPG", "Nova RTX 4060", 1099, 1249, 4.7, 6, "Core i5-14400F|RTX 4060 8GB|16GB DDR5|1TB NVMe|650W", "hs", "g"],
  ["g2", "gamingpc", "UPG", "Titan RTX 4070 Super", 1799, 0, 4.9, 3, "Ryzen 7 7800X3D|RTX 4070 Super 12GB|32GB DDR5|1TB NVMe|750W", "n", "gd"],
  ["g3", "gamingpc", "UPG", "Apex RTX 4090", 3899, 0, 5.0, 1, "Core i9-14900K|RTX 4090 24GB|64GB DDR5|2TB NVMe|1000W", "p", "gd"],
  ["g4", "gamingpc", "UPG", "Spark RX 7600", 849, 0, 4.5, 9, "Ryzen 5 7500F|RX 7600 8GB|16GB DDR5|500GB NVMe|600W", "", "gs"],
  ["o1", "officepc", "UPG", "Office Mini i3", 399, 0, 4.4, 18, "Core i3-13100|UHD 730|8GB DDR4|256GB SSD|300W", "", "os"],
  ["o2", "officepc", "UPG", "Office Pro i5", 599, 659, 4.6, 11, "Core i5-13400|UHD 730|16GB DDR4|512GB SSD|400W", "s", "op"],
  ["o3", "officepc", "UPG", "Studio Workstation", 2299, 0, 4.8, 2, "Ryzen 9 7950X|RTX 4060 Ti 16GB|64GB DDR5|2TB NVMe|850W", "p", "dp"],
  ["m1", "monitor", "LG", "UltraGear 27GP850", 379, 429, 4.7, 8, '27"|Nano IPS|2560×1440|165Hz|HDMI, DP', "hs", "g"],
  ["m2", "monitor", "Samsung", "Odyssey G5 32", 329, 0, 4.5, 6, '32"|VA|2560×1440|165Hz|HDMI, DP', "", "g"],
  ["m3", "monitor", "Dell", "UltraSharp U2723QE", 579, 0, 4.8, 4, '27"|IPS Black|3840×2160|60Hz|USB-C 90W', "p", "dp"],
  ["m4", "monitor", "AOC", "24G2", 169, 0, 4.5, 22, '23.8"|IPS|1920×1080|144Hz|HDMI, DP', "", "so"],
  ["c1", "cpu", "Intel", "Core i5-14400F", 219, 0, 4.7, 14, "10 (6P+4E)|LGA1700|4.7 GHz|65W|—", "", "g", { socket: "LGA1700", watt: 120 }],
  ["c2", "cpu", "Intel", "Core i7-14700K", 409, 0, 4.8, 5, "20 (8P+12E)|LGA1700|5.6 GHz|125W|UHD 770", "n", "gdp", { socket: "LGA1700", watt: 250 }],
  ["c3", "cpu", "AMD", "Ryzen 5 7600", 199, 229, 4.7, 16, "6|AM5|5.1 GHz|65W|Radeon", "s", "g", { socket: "AM5", watt: 90 }],
  ["c4", "cpu", "AMD", "Ryzen 7 7800X3D", 389, 0, 4.9, 6, "8|AM5|5.0 GHz|120W|Radeon", "h", "g", { socket: "AM5", watt: 120 }],
  ["v1", "gpu", "MSI", "GeForce RTX 4060 Ventus 2X", 299, 0, 4.6, 12, "RTX 4060|8GB|199 mm|115W|HDMI, 3×DP", "", "g", { length: 199, watt: 115 }],
  ["v2", "gpu", "ASUS", "TUF RTX 4070 Super", 629, 0, 4.8, 5, "RTX 4070 Super|12GB|301 mm|220W|HDMI, 3×DP", "h", "gd", { length: 301, watt: 220 }],
  ["v3", "gpu", "Gigabyte", "RTX 4090 Gaming OC", 1899, 0, 4.9, 1, "RTX 4090|24GB|340 mm|450W|HDMI, 3×DP", "p", "gd", { length: 340, watt: 450 }],
  ["v4", "gpu", "Sapphire", "Pulse RX 7600", 269, 289, 4.5, 9, "RX 7600|8GB|240 mm|165W|HDMI, 3×DP", "s", "g", { length: 240, watt: 165 }],
  ["b1", "motherboard", "MSI", "PRO B760M-A WiFi", 159, 0, 4.5, 10, "LGA1700|B760|mATX|DDR5|2× M.2", "", "", { socket: "LGA1700", ramType: "DDR5", form: "mATX" }],
  ["b2", "motherboard", "ASUS", "ROG Strix Z790-A", 349, 0, 4.8, 4, "LGA1700|Z790|ATX|DDR5|4× M.2", "p", "", { socket: "LGA1700", ramType: "DDR5", form: "ATX" }],
  ["b3", "motherboard", "Gigabyte", "B650 Gaming X AX", 199, 0, 4.6, 8, "AM5|B650|ATX|DDR5|3× M.2", "h", "", { socket: "AM5", ramType: "DDR5", form: "ATX" }],
  ["b4", "motherboard", "ASRock", "B760M-HDV/M.2 D4", 99, 0, 4.3, 13, "LGA1700|B760|mATX|DDR4|2× M.2", "", "", { socket: "LGA1700", ramType: "DDR4", form: "mATX" }],
  ["r1", "ram", "Kingston", "Fury Beast 32GB DDR5", 109, 0, 4.7, 20, "32GB|DDR5|6000 MHz|CL30|2×16GB", "h", "", { ramType: "DDR5" }],
  ["r2", "ram", "Corsair", "Vengeance LPX 16GB DDR4", 45, 0, 4.6, 25, "16GB|DDR4|3200 MHz|CL16|2×8GB", "", "", { ramType: "DDR4" }],
  ["r3", "ram", "G.Skill", "Trident Z5 RGB 64GB DDR5", 229, 0, 4.8, 3, "64GB|DDR5|6400 MHz|CL32|2×32GB", "p", "", { ramType: "DDR5" }],
  ["s1", "ssd", "Samsung", "990 Pro 1TB", 119, 139, 4.9, 15, "1TB|NVMe PCIe 4.0|7450 MB/s|6900 MB/s|M.2 2280", "hs", ""],
  ["s2", "ssd", "WD", "Blue SN580 500GB", 49, 0, 4.5, 30, "500GB|NVMe PCIe 4.0|4000 MB/s|3600 MB/s|M.2 2280", "", ""],
  ["s3", "ssd", "Crucial", "T500 2TB", 169, 0, 4.7, 7, "2TB|NVMe PCIe 4.0|7400 MB/s|7000 MB/s|M.2 2280", "n", ""],
  ["p1", "psu", "be quiet!", "System Power 10 650W", 69, 0, 4.5, 14, "650W|80+ Bronze|—|120 mm", "", "", { watt: 650 }],
  ["p2", "psu", "Corsair", "RM750e", 109, 0, 4.7, 9, "750W|80+ Gold|Full|120 mm", "h", "", { watt: 750 }],
  ["p3", "psu", "Seasonic", "Vertex GX-1000", 219, 0, 4.8, 3, "1000W|80+ Gold|Full|135 mm", "p", "", { watt: 1000 }],
  ["k1", "case", "DeepCool", "CC560", 59, 0, 4.4, 12, "ATX, mATX|370 mm|163 mm|4× 120 mm|Glass", "", "", { forms: ["ATX", "mATX"], maxGpu: 370, maxCooler: 163 }],
  ["k2", "case", "NZXT", "H5 Flow", 94, 0, 4.7, 7, "ATX, mATX|365 mm|165 mm|2× 120 mm|Glass", "h", "", { forms: ["ATX", "mATX"], maxGpu: 365, maxCooler: 165 }],
  ["k3", "case", "UPG", "Cube M320", 49, 0, 4.3, 10, "mATX|320 mm|157 mm|1× 120 mm|Mesh", "", "", { forms: ["mATX"], maxGpu: 320, maxCooler: 157 }],
  ["q1", "cooler", "DeepCool", "AK400", 35, 0, 4.7, 18, "Tower|LGA1700, AM5|155 mm|220W|120 mm", "h", "", { sockets: ["LGA1700", "AM5"], height: 155 }],
  ["q2", "cooler", "Noctua", "NH-D15", 109, 0, 4.9, 4, "Dual tower|LGA1700, AM5|165 mm|250W|2× 140 mm", "p", "", { sockets: ["LGA1700", "AM5"], height: 165 }],
  ["q3", "cooler", "UPG", "Frost 120 Intel", 22, 0, 4.4, 20, "Tower|LGA1700|148 mm|150W|120 mm", "", "", { sockets: ["LGA1700"], height: 148 }],
  ["kb1", "keyboard", "Logitech", "G Pro X TKL", 149, 0, 4.7, 9, "Mechanical|GX Brown|TKL|RGB|USB-C, 2.4 GHz", "n", "g"],
  ["kb2", "keyboard", "Redragon", "K552 Kumara", 39, 49, 4.5, 26, "Mechanical|Outemu Red|TKL|RGB|USB", "s", "gs"],
  ["ms1", "mouse", "Razer", "DeathAdder V3", 69, 0, 4.8, 13, "Focus Pro 30K|30000 DPI|59 g|5|USB", "h", "g"],
  ["ms2", "mouse", "Logitech", "G102 Lightsync", 25, 0, 4.6, 34, "Mercury|8000 DPI|85 g|6|USB", "", "gso"],
  ["h1", "headset", "HyperX", "Cloud II", 79, 0, 4.7, 17, "Closed-back|53 mm|Detachable|7.1|USB, 3.5 mm", "h", "g"],
  ["h2", "headset", "SteelSeries", "Arctis Nova 7", 179, 0, 4.7, 5, "Closed-back|40 mm|Retractable|Spatial|2.4 GHz, BT", "n", "g"],
  ["rt1", "router", "TP-Link", "Archer AX55", 89, 0, 4.6, 16, "Wi-Fi 6|AX3000|2.4 + 5 GHz|4× LAN 1G|120 m²", "", "o"],
  ["rt2", "router", "ASUS", "RT-AX88U Pro", 279, 0, 4.8, 3, "Wi-Fi 6|AX6000|2.4 + 5 GHz|2× 2.5G, 4× 1G|230 m²", "p", "go"],
];

export const PRODUCTS: Product[] = ROWS.map(([id, cat, brand, name, price, old, rating, stock, specs, badges, purposes, compat]) => ({
  id, cat, brand, name, price, old: old || undefined, rating, stock,
  specs: specs.split("|"),
  badges: badges.split("").map((b) => B[b]),
  purposes: purposes.split("").map((p) => P[p]),
  compat,
}));

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const product = (id: string | undefined) => (id ? byId.get(id) : undefined);
export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();

/** Configurations of a ready computer; each adds to the base price. */
export const VARIANTS = [
  { key: "v.base", add: 0 },
  { key: "v.ram", add: 80 },
  { key: "v.max", add: 190 },
] as const;
export const hasVariants = (p: Product) => p.cat === "laptop" || p.cat === "gamingpc" || p.cat === "officepc";
export const discountPct = (p: Product) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
