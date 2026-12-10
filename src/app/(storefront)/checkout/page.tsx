"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Landmark, Lock, ShoppingBag, Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCartStore } from "@/stores/cart.store";
import { useAuth } from "@/features/authentication/auth-context";
import { formatCurrency } from "@/lib/utilities/currency";
import { addressSchema } from "@/lib/validations/customer";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const checkoutFormSchema = addressSchema.extend({
  email: z.string().trim().email("Valid email is required"),
  deliveryInstructions: z.string().trim().max(300).optional(),
  paymentMethod: z.enum(["BANK_TRANSFER", "BANK_DEPOSIT"]),
  couponCode: z.string().trim().max(40).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

interface CheckoutSuccessResponse {
  checkoutGroupId: string;
  paymentId: string;
  orders: Array<{
    orderId: string;
    orderNumber: string;
    storeName: string;
    totalAmount: number;
  }>;
  grandTotal: number;
  currency: string;
  bankDetails: {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    branch: string;
    instructions: string;
  };
}

const SL_DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kalutara",
  "Kandy",
  "Galle",
  "Matara",
  "Kurunegala",
  "Negombo",
  "Jaffna",
  "Anuradhapura",
  "Ratnapura",
  "Badulla",
];

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { user } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<CheckoutSuccessResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: user?.displayName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      district: "Colombo",
      paymentMethod: "BANK_TRANSFER",
    },
  });

  // Client-side preview grouped by seller (authoritative totals are always recalculated on server)
  const sellerGroups = useMemo(() => {
    const map = new Map<
      string,
      { storeName: string; items: typeof items; subtotal: number }
    >();
    for (const item of items) {
      const existing = map.get(item.sellerId);
      const line = item.unitPrice * item.quantity;
      if (!existing) {
        map.set(item.sellerId, {
          storeName: item.storeName,
          items: [item],
          subtotal: line,
        });
      } else {
        existing.items.push(item);
        existing.subtotal += line;
      }
    }
    return Array.from(map.values());
  }, [items]);

  const estimatedSubtotal = items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );

  async function onSubmit(data: CheckoutFormValues) {
    setServerError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          email: data.email,
          shippingAddress: {
            fullName: data.fullName,
            phone: data.phone,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2 || null,
            city: data.city,
            district: data.district,
            postalCode: data.postalCode,
          },
          deliveryInstructions: data.deliveryInstructions || null,
          paymentMethod: data.paymentMethod,
          couponCode: data.couponCode || null,
        }),
      });

      const json = (await res.json()) as CheckoutSuccessResponse & {
        error?: string;
      };
      if (!res.ok) {
        setServerError(json.error || "Checkout failed. Please try again.");
        return;
      }

      clearCart();
      setConfirmation(json);
      toast({
        title: "Order placed!",
        description: `Reference ${json.checkoutGroupId}`,
      });
    } catch {
      setServerError("Network error while placing your order.");
    }
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
        <Card className="p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <Badge variant="warning">Payment Pending Verification</Badge>
            <h1 className="text-2xl font-bold">Order Placed Successfully</h1>
            <p className="text-sm text-muted-foreground">
              Checkout Reference:{" "}
              <span className="font-mono font-semibold text-foreground">
                {confirmation.checkoutGroupId}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2 text-sm">
            <p className="font-semibold flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary" />
              Bank Transfer Instructions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <p>
                <strong>Bank:</strong> {confirmation.bankDetails.bankName}
              </p>
              <p>
                <strong>Branch:</strong> {confirmation.bankDetails.branch}
              </p>
              <p>
                <strong>Account Name:</strong>{" "}
                {confirmation.bankDetails.accountHolderName}
              </p>
              <p>
                <strong>Account Number:</strong>{" "}
                {confirmation.bankDetails.accountNumber}
              </p>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              {confirmation.bankDetails.instructions}
            </p>
            <p className="text-sm font-bold text-primary pt-1">
              Total Payable: {formatCurrency(confirmation.grandTotal)}
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold">
              Seller Sub-Orders ({confirmation.orders.length})
            </h2>
            <div className="divide-y divide-border rounded-xl border border-border">
              {confirmation.orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="flex items-center justify-between px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">{ord.orderNumber}</p>
                    <p className="text-muted-foreground">{ord.storeName}</p>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(ord.totalAmount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Link href="/account/receipts">
              <Button>Upload Payment Receipt</Button>
            </Link>
            <Link href="/account/orders">
              <Button variant="outline">View My Orders</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mx-auto" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="text-sm text-muted-foreground">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link href="/products" className="inline-block">
          <Button>Browse Marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Secure Checkout
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Multi-vendor orders are automatically split by seller while keeping one combined bank-transfer reference.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-primary px-3 py-1 text-white">1. Delivery</span>
          <span className="text-muted-foreground">→</span>
          <span className="rounded-full bg-navy px-3 py-1 text-white">2. Bank Transfer</span>
          <span className="text-muted-foreground">→</span>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-muted-foreground">3. Receipt Upload</span>
        </div>
      </div>

      {!user && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-center justify-between gap-4">
          <span>Please sign in to place your order and upload your payment receipt.</span>
          <Link href="/auth/login">
            <Button size="sm">Sign In</Button>
          </Link>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-7 space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                1. Delivery &amp; Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {serverError && (
                <div className="sm:col-span-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {serverError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium">Full Name</label>
                <Input placeholder="Kasun Perera" {...register("fullName")} />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Contact Number</label>
                <Input placeholder="+94 77 123 4567" {...register("phone")} />
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Email Address</label>
                <Input type="email" placeholder="kasun@example.com" {...register("email")} />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Address Line 1</label>
                <Input placeholder="No. 45, Galle Road" {...register("addressLine1")} />
                {errors.addressLine1 && (
                  <p className="text-xs text-destructive">
                    {errors.addressLine1.message}
                  </p>
                )}
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">
                  Address Line 2 (Optional)
                </label>
                <Input placeholder="Apartment, suite, landmark" {...register("addressLine2")} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">City</label>
                <Input placeholder="Colombo 03" {...register("city")} />
                {errors.city && (
                  <p className="text-xs text-destructive">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">District</label>
                <select
                  {...register("district")}
                  className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                >
                  {SL_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Postal Code</label>
                <Input placeholder="00300" {...register("postalCode")} />
                {errors.postalCode && (
                  <p className="text-xs text-destructive">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Promo / Coupon Code (Optional)
                </label>
                <Input placeholder="e.g. WELCOME5" {...register("couponCode")} />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Gate code, preferred delivery time..."
                  {...register("deliveryInstructions")}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                2. Manual Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <label className="flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer hover:bg-secondary/40">
                <input
                  type="radio"
                  value="BANK_TRANSFER"
                  {...register("paymentMethod")}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold">Online Bank Transfer (CEFT / SLIPS)</p>
                  <p className="text-xs text-muted-foreground">
                    Transfer via your Sri Lankan banking app and upload your receipt after placing the order.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer hover:bg-secondary/40">
                <input
                  type="radio"
                  value="BANK_DEPOSIT"
                  {...register("paymentMethod")}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold">Over-the-Counter Bank Deposit</p>
                  <p className="text-xs text-muted-foreground">
                    Deposit cash at a branch or CDM and upload a clear photo of the deposit slip.
                  </p>
                </div>
              </label>
            </CardContent>
          </Card>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isSubmitting || !user}
          >
            <Lock className="h-4 w-4" />
            {isSubmitting ? "Placing Order..." : "Place Order & View Bank Details"}
          </Button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 space-y-4">
          <Card className="sticky top-36">
            <CardHeader>
              <CardTitle className="text-base">
                Order Summary ({sellerGroups.length}{" "}
                {sellerGroups.length === 1 ? "Seller" : "Sellers"})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sellerGroups.map((group) => (
                <div
                  key={group.storeName}
                  className="rounded-xl border border-border p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-primary" />
                      {group.storeName}
                    </span>
                    <span>{formatCurrency(group.subtotal)}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {group.items.map((item) => (
                      <li
                        key={`${item.productId}-${item.variantId || "base"}`}
                        className="flex justify-between gap-2"
                      >
                        <span className="truncate">
                          {item.quantity} × {item.title}
                        </span>
                        <span className="shrink-0 font-medium text-foreground">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="border-t border-border pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Subtotal</span>
                  <span>{formatCurrency(estimatedSubtotal)}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Final delivery fees (free over {formatCurrency(25000)} per store) and coupon discounts are verified on the server.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
