export const FEATURED_POSITIONS = Array.from({ length: 10 }, (_, index) => index + 1);

export function isValidFeaturedPosition(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}

export function firstFreeFeaturedPosition(usedPositions: readonly number[]): number | null {
  const used = new Set(usedPositions);
  return FEATURED_POSITIONS.find((position) => !used.has(position)) ?? null;
}

/** Featured providers come first by manual position; everyone else keeps name ordering. */
export function sortProvidersForService<
  T extends { name: string; featured_position?: number | null },
>(providers: readonly T[]): T[] {
  return [...providers].sort((a, b) => {
    const aPosition = a.featured_position ?? null;
    const bPosition = b.featured_position ?? null;
    if (aPosition !== null && bPosition !== null && aPosition !== bPosition) {
      return aPosition - bPosition;
    }
    if (aPosition !== null && bPosition === null) return -1;
    if (aPosition === null && bPosition !== null) return 1;
    return a.name.localeCompare(b.name, "bs", { sensitivity: "base" });
  });
}
