import type { OrderStatus, PaymentStatus } from "@/constants/marketplace";

const SELLER_ALLOWED_TRANSITIONS: Record<string, OrderStatus[]> = {
  PAYMENT_APPROVED: ["PROCESSING", "PACKED"],
  PROCESSING: ["PACKED", "SHIPPED"],
  PACKED: ["SHIPPED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
};

/**
 * Validates whether a seller can transition an order to `nextStatus`.
 * Requires paymentStatus === "APPROVED" before any fulfillment progress.
 */
export function canSellerTransitionOrder(
  currentStatus: OrderStatus,
  paymentStatus: PaymentStatus,
  nextStatus: OrderStatus
): { allowed: boolean; reason?: string } {
  if (paymentStatus !== "APPROVED") {
    return {
      allowed: false,
      reason: "Order payment must be approved by an administrator before fulfillment.",
    };
  }
  const allowedNext = SELLER_ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(nextStatus)) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${currentStatus} to ${nextStatus}.`,
    };
  }
  return { allowed: true };
}

/**
 * Computes next stock balance and rejects negative inventory.
 */
export function computeNextStock(currentStock: number, delta: number): number {
  const next = currentStock + delta;
  if (next < 0) {
    throw new Error(
      `Insufficient stock: current ${currentStock}, adjustment ${delta} would result in negative inventory.`
    );
  }
  return next;
}

/**
 * Generates URL-safe slug and lowercase search keywords for Firestore indexing.
 */
export function buildProductSlugAndKeywords(
  title: string,
  brand?: string | null,
  categoryId?: string
): { slug: string; searchKeywords: string[] } {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const tokens = new Set<string>();
  for (const word of title.toLowerCase().split(/\s+/)) {
    const clean = word.replace(/[^a-z0-9]/g, "");
    if (clean.length >= 2) tokens.add(clean);
  }
  if (brand) {
    tokens.add(brand.toLowerCase().trim());
  }
  if (categoryId) {
    tokens.add(categoryId.toLowerCase());
  }

  return { slug, searchKeywords: Array.from(tokens).slice(0, 25) };
}
