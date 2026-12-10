import { describe, expect, it } from "vitest";
import {
  canReviewPayment,
  canSubmitReceipt,
  validateReceiptFile,
} from "@/lib/utilities/payment-guards";
import { paymentReviewSchema } from "@/lib/validations/payment";

describe("payment receipt security guards", () => {
  it("validates receipt MIME types and 5 MB max size", () => {
    expect(validateReceiptFile("image/jpeg", 1024 * 500).valid).toBe(true);
    expect(validateReceiptFile("application/pdf", 1024 * 1024).valid).toBe(true);
    expect(validateReceiptFile("application/x-msdownload", 1024).valid).toBe(
      false
    );
    expect(validateReceiptFile("image/png", 6 * 1024 * 1024).valid).toBe(false);
  });

  it("prevents duplicate submissions while allowing replacement after rejection", () => {
    expect(canSubmitReceipt("NOT_SUBMITTED").allowed).toBe(true);
    expect(canSubmitReceipt("REJECTED").allowed).toBe(true);
    expect(canSubmitReceipt("PENDING_VERIFICATION").allowed).toBe(false);
    expect(canSubmitReceipt("APPROVED").allowed).toBe(false);
  });

  it("allows only admins to review pending receipts and requires rejection reason", () => {
    expect(canReviewPayment("customer", "PENDING_VERIFICATION").allowed).toBe(
      false
    );
    expect(canReviewPayment("seller", "PENDING_VERIFICATION").allowed).toBe(
      false
    );
    expect(canReviewPayment("admin", "PENDING_VERIFICATION").allowed).toBe(
      true
    );
    expect(canReviewPayment("admin", "APPROVED").allowed).toBe(false);

    expect(
      paymentReviewSchema.safeParse({
        receiptId: "r1",
        decision: "REJECTED",
        reason: "",
      }).success
    ).toBe(false);
    expect(
      paymentReviewSchema.safeParse({
        receiptId: "r1",
        decision: "REJECTED",
        reason: "Reference number does not match bank statement",
      }).success
    ).toBe(true);
  });
});
