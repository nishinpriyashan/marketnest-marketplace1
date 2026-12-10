import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1),
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(120),
  comment: z.string().trim().min(10).max(1500),
});

export const promotionSchema = z.object({
  type: z.enum(["COUPON", "FLASH_DEAL", "BANNER"]),
  code: z.string().trim().max(30).optional().nullable(),
  title: z.string().trim().min(3).max(120),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive(),
  minPurchaseAmount: z.number().min(0).default(0),
  usageLimit: z.number().int().positive().default(100),
});
