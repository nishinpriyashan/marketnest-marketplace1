import { z } from "zod";

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{9,15}$/, "Valid phone number is required"),
});
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Recipient name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{9,15}$/, "Valid contact number is required"),
  addressLine1: z.string().trim().min(5, "Street address is required").max(200),
  addressLine2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(2, "City is required").max(60),
  district: z.string().trim().min(2, "District is required").max(60),
  postalCode: z.string().trim().min(4, "Postal code is required").max(12),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const checkoutItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(50),
});

export const checkoutSchema = z.object({
  items: z.array(checkoutItemInputSchema).min(1, "Cart cannot be empty").max(50),
  email: z.string().trim().email("Valid email is required"),
  shippingAddress: addressSchema,
  deliveryInstructions: z.string().trim().max(300).optional().nullable(),
  paymentMethod: z.enum(["BANK_TRANSFER", "BANK_DEPOSIT"]),
  couponCode: z.string().trim().max(40).optional().nullable(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
