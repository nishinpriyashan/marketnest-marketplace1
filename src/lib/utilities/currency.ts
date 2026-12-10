import { brandConfig } from "@/config/brand";

/**
 * Formats a numeric amount in the configured marketplace currency (default: LKR).
 */
export function formatCurrency(
  amount: number,
  currency: string = brandConfig.defaultCurrency,
  locale: string = brandConfig.locale
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  if (currency === "LKR") {
    return `Rs. ${new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount)}`;
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

/**
 * Computes effective unit price from base price and discount configuration.
 */
export function calculateEffectivePrice(
  price: number,
  discountType: "none" | "percentage" | "fixed",
  discountValue: number
): number {
  if (price <= 0) return 0;
  if (discountType === "percentage" && discountValue > 0) {
    const clamped = Math.min(discountValue, 95);
    return Math.max(0, Math.round((price * (1 - clamped / 100)) * 100) / 100);
  }
  if (discountType === "fixed" && discountValue > 0) {
    return Math.max(0, Math.round((price - discountValue) * 100) / 100);
  }
  return Math.round(price * 100) / 100;
}
