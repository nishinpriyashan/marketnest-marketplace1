import type { PaymentStatus, UserRole } from "@/constants/marketplace";
import {
  ALLOWED_RECEIPT_MIME_TYPES,
  MAX_RECEIPT_FILE_BYTES,
} from "@/lib/validations/payment";

/**
 * Validates receipt file MIME type and size before upload or persistence.
 */
export function validateReceiptFile(
  mimeType: string,
  fileSize: number
): { valid: boolean; reason?: string } {
  if (
    !ALLOWED_RECEIPT_MIME_TYPES.includes(
      mimeType as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      reason: "Only JPG, PNG, WebP images or PDF files are allowed.",
    };
  }
  if (fileSize <= 0 || fileSize > MAX_RECEIPT_FILE_BYTES) {
    return {
      valid: false,
      reason: "File size must be between 1 byte and 5 MB.",
    };
  }
  return { valid: true };
}

/**
 * Prevents duplicate receipt submissions when a receipt is already pending or approved.
 * Allows replacement when NOT_SUBMITTED or REJECTED.
 */
export function canSubmitReceipt(currentPaymentStatus: PaymentStatus): {
  allowed: boolean;
  reason?: string;
} {
  if (
    currentPaymentStatus === "NOT_SUBMITTED" ||
    currentPaymentStatus === "REJECTED"
  ) {
    return { allowed: true };
  }
  if (currentPaymentStatus === "PENDING_VERIFICATION") {
    return {
      allowed: false,
      reason: "A payment receipt is already pending administrator verification.",
    };
  }
  return {
    allowed: false,
    reason: `Cannot submit receipt when payment status is ${currentPaymentStatus}.`,
  };
}

/**
 * Enforces that only an authorized admin can approve/reject a pending receipt.
 */
export function canReviewPayment(
  actorRole: UserRole,
  currentReceiptStatus: string
): { allowed: boolean; reason?: string } {
  if (actorRole !== "admin") {
    return {
      allowed: false,
      reason: "Only authorized administrators can review payment receipts.",
    };
  }
  if (currentReceiptStatus !== "PENDING_VERIFICATION") {
    return {
      allowed: false,
      reason: `Receipt is already ${currentReceiptStatus}.`,
    };
  }
  return { allowed: true };
}
