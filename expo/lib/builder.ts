import { product, type Product } from "./catalog";

export const STEPS = ["cpu", "cooler", "motherboard", "ram", "gpu", "ssd", "psu", "case"] as const;
export type Step = (typeof STEPS)[number];
export type Build = Partial<Record<Step, string>>;
export type Reason = { key: string; params?: Record<string, string | number> };

/** Watts the rest of the machine draws besides the CPU and GPU. */
const BASE_WATTS = 60;
/** A power supply must cover the estimated load plus this share. */
export const HEADROOM = 0.3;

const part = (b: Build, s: Step): Product | undefined => product(b[s]);

/** Estimated load in watts of the parts chosen so far. */
export function load(b: Build): number {
  return BASE_WATTS + (part(b, "cpu")?.compat?.watt ?? 0) + (part(b, "gpu")?.compat?.watt ?? 0);
}

/** The smallest power supply this build may use. */
export const requiredWatts = (b: Build) => Math.ceil(load(b) * (1 + HEADROOM));

/** Why `candidate` cannot go into `step` beside the parts already chosen, or null when it fits. */
export function whyNot(step: Step, candidate: Product, build: Build): Reason | null {
  const b: Build = { ...build, [step]: candidate.id };
  const cpu = part(b, "cpu")?.compat, cooler = part(b, "cooler")?.compat, mb = part(b, "motherboard")?.compat;
  const ram = part(b, "ram")?.compat, gpu = part(b, "gpu")?.compat, psu = part(b, "psu")?.compat, pcCase = part(b, "case")?.compat;
  const touches = (...steps: Step[]) => steps.includes(step);

  if (touches("cpu", "motherboard") && cpu && mb && cpu.socket !== mb.socket)
    return { key: "why.socket", params: { a: cpu.socket ?? "", b: mb.socket ?? "" } };
  if (touches("cpu", "cooler") && cpu && cooler && !cooler.sockets?.includes(cpu.socket ?? ""))
    return { key: "why.coolerSocket", params: { a: cpu.socket ?? "" } };
  if (touches("cooler", "case") && cooler && pcCase && (cooler.height ?? 0) > (pcCase.maxCooler ?? 0))
    return { key: "why.coolerHeight", params: { a: cooler.height ?? 0, b: pcCase.maxCooler ?? 0 } };
  if (touches("ram", "motherboard") && ram && mb && ram.ramType !== mb.ramType)
    return { key: "why.ram", params: { a: ram.ramType ?? "", b: mb.ramType ?? "" } };
  if (touches("motherboard", "case") && mb && pcCase && !pcCase.forms?.includes(mb.form ?? ""))
    return { key: "why.form", params: { a: mb.form ?? "" } };
  if (touches("gpu", "case") && gpu && pcCase && (gpu.length ?? 0) > (pcCase.maxGpu ?? 0))
    return { key: "why.gpuLength", params: { a: gpu.length ?? 0, b: pcCase.maxGpu ?? 0 } };
  if (touches("cpu", "gpu", "psu") && psu && (psu.watt ?? 0) < requiredWatts(b))
    return { key: "why.psu", params: { a: psu.watt ?? 0, b: requiredWatts(b) } };
  return null;
}

export const isComplete = (b: Build) => STEPS.every((s) => b[s]);
export const buildTotal = (b: Build) => STEPS.reduce((sum, s) => sum + (part(b, s)?.price ?? 0), 0);

export const PRESETS: Record<"budget" | "gaming" | "pro", Build> = {
  budget: { cpu: "c1", cooler: "q3", motherboard: "b4", ram: "r2", gpu: "v1", ssd: "s2", psu: "p1", case: "k3" },
  gaming: { cpu: "c4", cooler: "q1", motherboard: "b3", ram: "r1", gpu: "v2", ssd: "s1", psu: "p2", case: "k2" },
  pro: { cpu: "c2", cooler: "q2", motherboard: "b2", ram: "r3", gpu: "v3", ssd: "s3", psu: "p3", case: "k2" },
};
