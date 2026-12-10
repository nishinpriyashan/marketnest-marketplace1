import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80, "Full name is too long"),
    email: z.string().trim().email("Please enter a valid email address"),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s-]{9,15}$/, "Please enter a valid Sri Lanka phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const sellerApplicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(3, "Store / business name must be at least 3 characters")
    .max(100),
  businessType: z.enum(["individual", "company"]),
  nicOrBrNumber: z
    .string()
    .trim()
    .min(5, "Valid NIC or Business Registration number is required")
    .max(40),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{9,15}$/, "Valid contact phone number is required"),
  email: z.string().trim().email("Valid business email is required"),
  address: z.string().trim().min(5, "Business address is required").max(200),
  city: z.string().trim().min(2, "City is required").max(60),
  storeDescription: z
    .string()
    .trim()
    .min(20, "Please describe what you plan to sell (at least 20 characters)")
    .max(500),
});
export type SellerApplicationInput = z.infer<typeof sellerApplicationSchema>;
