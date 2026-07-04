export const THRESHOLDS = {
  OUT_OF_STOCK: 0,
  LOW_STOCK: 10,
} as const;

export type ItemStatus = "available" | "low" | "out";

/**
 * Derives the display status of a food item from its quantity.
 * This is computed on read — no status column is stored in the DB.
 *   out       quantity <= 0
 *   low       0 < quantity < 10
 *   available quantity >= 10
 */
export function getItemStatus(quantity: number): ItemStatus {
  if (quantity <= THRESHOLDS.OUT_OF_STOCK) {return "out";}
  if (quantity < THRESHOLDS.LOW_STOCK) {return "low";}
  return "available";
}

/**
 * Returns true if the expiration date falls within `withinDays` days from now.
 * Returns false for missing or unparseable dates.
 */
export function isExpiringSoon(expirationDate: string | null | undefined, withinDays = 7): boolean {
  if (!expirationDate) {return false;}
  const exp = new Date(expirationDate).getTime();
  if (Number.isNaN(exp)) {return false;}
  const cutoff = Date.now() + withinDays * 24 * 60 * 60 * 1000;
  return exp <= cutoff;
}

/** Shape of a food_items row as returned from D1. */
export interface FoodItemRow {
  id: string;
  foodbank_id: string;
  item_name: string;
  category: string | null;
  quantity: number;
  unit: string | null;
  expiration_date: string | null;
}

/** Food_items row enriched with computed fields — returned by GET /api/food-items and agent tools. */
export interface FoodItemEnriched extends FoodItemRow {
  status: ItemStatus;
  expiring_soon: boolean;
}

/** Enriches a raw D1 row with computed status and expiry flag. */
export function enrichItem(row: FoodItemRow): FoodItemEnriched {
  return {
    ...row,
    status: getItemStatus(row.quantity),
    expiring_soon: isExpiringSoon(row.expiration_date),
  };
}
