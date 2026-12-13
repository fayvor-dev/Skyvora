import { aircraftFleet } from "@/lib/aircraft";

export const DEPOSIT_RATE = 0.1;

export function hourlyRateFor(mode: string, slug: string, category: string): number | null {
  if (mode === "specific") return aircraftFleet.find((a) => a.slug === slug)?.hourlyRate ?? null;
  if (mode === "category") {
    const list = aircraftFleet.filter((a) => a.category === category);
    return list.length ? Math.round(list.reduce((s, a) => s + a.hourlyRate, 0) / list.length) : null;
  }
  return null;
}
