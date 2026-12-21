export type ProviderType = "majstor" | "izvodjac" | "firma";

export const PROVIDER_TYPES: { value: ProviderType; label: string }[] = [
  { value: "majstor", label: "Majstor" },
  { value: "izvodjac", label: "Izvođač" },
  { value: "firma", label: "Firma" },
];

export type TypeCounts = Record<ProviderType, number>;

export function emptyCounts(): TypeCounts {
  return { majstor: 0, izvodjac: 0, firma: 0 };
}

export function countLabel(type: ProviderType, n: number): string {
  if (type === "majstor") return `${n} ${n === 1 ? "majstor" : "majstora"}`;
  if (type === "izvodjac") return `${n} ${n === 1 ? "izvođač" : "izvođača"}`;
  return `${n} ${n === 1 ? "firma" : "firmi"}`;
}

/** Service numbers display as 01, 02 … 99, 100 … */
export function formatServiceNo(n: number): string {
  return String(n).padStart(2, "0");
}

export function normalizeProviderType(v: string | null | undefined): ProviderType {
  return v === "izvodjac" || v === "firma" ? v : "majstor";
}
