import { z } from "zod";

export const ALLOWED_RECEIPT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_RECEIPT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const receiptUploadSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  referenceNumber: z
    .string()
    .trim()
    .min(3, "Payment reference number is required")
    .max(80),
  amountTransferred: z.number().positive("Amount transferred must be positive"),
  transferDate: z.string().min(4, "Transfer date is required"),
  bankName: z.string().trim().max(80).optional().nullable(),
  storagePath: z.string().min(1, "Receipt file upload is required"),
  mimeType: z.enum(ALLOWED_RECEIPT_MIME_TYPES),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_RECEIPT_FILE_BYTES, "Receipt file must be 5 MB or smaller"),
});
export type ReceiptUploadInput = z.infer<typeof receiptUploadSchema>;

export const paymentReviewSchema = z
  .object({
    receiptId: z.string().min(1),
    decision: z.enum(["APPROVED", "REJECTED"]),
    reason: z.string().trim().max(300).optional(),
  })
  .refine(
    (data) =>
      data.decision === "APPROVED" ||
      (typeof data.reason === "string" && data.reason.trim().length >= 5),
    {
      message: "A rejection reason (at least 5 characters) is required.",
      path: ["reason"],
    }
  );
export type PaymentReviewInput = z.infer<typeof paymentReviewSchema>;

export const bankDetailsSchema = z.object({
  bankName: z.string().trim().min(2, "Bank name is required").max(100),
  accountHolderName: z
    .string()
    .trim()
    .min(2, "Account holder name is required")
    .max(100),
  accountNumber: z
    .string()
    .trim()
    .min(4, "Account number is required")
    .max(40),
  branch: z.string().trim().min(2, "Branch is required").max(80),
  instructions: z.string().trim().min(10, "Instructions are required").max(500),
});
export type BankDetailsInput = z.infer<typeof bankDetailsSchema>;
