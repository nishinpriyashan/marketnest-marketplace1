"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { calculateEffectivePrice, formatCurrency } from "@/lib/utilities/currency";
import {
  sellerProductSchema,
  type SellerProductInput,
} from "@/lib/validations/seller";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AddSellerProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SellerProductInput>({
    resolver: zodResolver(sellerProductSchema),
    defaultValues: {
      categoryId: INITIAL_CATEGORIES[0]!.id,
      discountType: "none",
      discountValue: 0,
      stock: 10,
      status: "active",
    },
  });

  const watchedPrice = watch("price") || 0;
  const watchedDiscountType = watch("discountType") || "none";
  const watchedDiscountValue = watch("discountValue") || 0;
  const previewPrice = calculateEffectivePrice(
    Number(watchedPrice),
    watchedDiscountType,
    Number(watchedDiscountValue)
  );

  async function onSubmit(data: SellerProductInput) {
    setServerError(null);
    const res = await fetch("/api/seller/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setServerError(json.error || "Failed to publish product");
      return;
    }
    toast({ title: "Product published", description: data.title });
    router.push("/seller/products");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Product Details (LKR)</CardTitle>
        </CardHeader>
        <CardContent>
          {serverError && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium">Product Title</label>
              <Input placeholder="e.g. Wireless Noise-Canceling Headphones" {...register("title")} />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Category</label>
              <select
                {...register("categoryId")}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
              >
                {INITIAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Brand (Optional)</label>
              <Input placeholder="e.g. Sony" {...register("brand")} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">SKU</label>
              <Input placeholder="e.g. CTH-HD-001" {...register("sku")} />
              {errors.sku && (
                <p className="text-xs text-destructive">{errors.sku.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Initial Stock</label>
              <Input
                type="number"
                {...register("stock", { valueAsNumber: true })}
              />
              {errors.stock && (
                <p className="text-xs text-destructive">{errors.stock.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Base Price (LKR)</label>
              <Input
                type="number"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
              />
              {errors.price && (
                <p className="text-xs text-destructive">{errors.price.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Discount Type</label>
              <select
                {...register("discountType")}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
              >
                <option value="none">No Discount</option>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (LKR)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Discount Value</label>
              <Input
                type="number"
                step="0.01"
                {...register("discountValue", { valueAsNumber: true })}
              />
            </div>

            <div className="flex items-end pb-2 text-xs">
              <span className="text-muted-foreground">
                Effective Selling Price:{" "}
                <strong className="text-sm text-primary">
                  {formatCurrency(previewPrice)}
                </strong>
              </span>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium">Description</label>
              <textarea
                rows={4}
                {...register("description")}
                className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 pt-2">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Publishing..." : "Publish Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
