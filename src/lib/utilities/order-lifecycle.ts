import type { OrderStatus } from "@/constants/marketplace";

const CANCELLABLE_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "PAYMENT_APPROVED",
  "PROCESSING",
  "PACKED",
];

export const ORDER_TIMELINE_STEPS: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "PAYMENT_APPROVED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function canCustomerCancelOrder(status: OrderStatus): {
  allowed: boolean;
  reason?: string;
} {
  if (CANCELLABLE_STATUSES.includes(status)) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `Orders with status ${status} cannot be cancelled.`,
  };
}

export function canCustomerRequestReturn(status: OrderStatus): {
  allowed: boolean;
  reason?: string;
} {
  if (status === "DELIVERED") {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: "Return requests can only be submitted for delivered orders.",
  };
}
