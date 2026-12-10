import { z } from "zod";

export const sellerProductSchema = z.object({
  title: z.string().trim().min(3, "Product title must be at least 3 characters").max(150),
  description: z.string().trim().min(15, "Description must be at least 15 characters").max(4000),
  categoryId: z.string().min(1, "Category is required"),
  brand: z.string().trim().max(60).optional().nullable(),
  sku: z.string().trim().min(2, "SKU is required").max(40),
  price: z.number().positive("Price must be greater than 0"),
  discountType: z.enum(["none", "percentage", "fixed"]),
  discountValue: z.number().min(0),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  status: z.enum(["draft", "active", "archived"]).optional(),
});
export type SellerProductInput = z.infer<typeof sellerProductSchema>;

export const stockAdjustmentSchema = z.object({
  productId: z.string().min(1),
  delta: z.number().int().refine((v) => v !== 0, "Adjustment cannot be zero"),
  type: z.enum(["RESTOCK", "ADJUSTMENT"]),
  note: z.string().trim().min(2, "Reason/note is required").max(200),
});
export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;

export const sellerOrderUpdateSchema = z.object({
  orderId: z.string().min(1),
  nextStatus: z.enum([
    "PROCESSING",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ]),
  note: z.string().trim().max(200).optional(),
});
export type SellerOrderUpdateInput = z.infer<typeof sellerOrderUpdateSchema>;

export const storeUpdateSchema = z.object({
  name: z.string().trim().min(3, "Store name is required").max(100),
  description: z.string().trim().min(10, "Store description is required").max(500),
  city: z.string().trim().min(2, "City is required").max(60),
});
export type StoreUpdateInput = z.infer<typeof storeUpdateSchema>;
