"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { storeUpdateSchema, type StoreUpdateInput } from "@/lib/validations/seller";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SellerStorePage() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StoreUpdateInput>({
    resolver: zodResolver(storeUpdateSchema),
  });

  useEffect(() => {
    fetch("/api/seller/store")
      .then((r) => (r.ok ? r.json() : { store: null }))
      .then((d: { store?: StoreUpdateInput | null }) => {
        if (d.store) reset(d.store);
      });
  }, [reset]);

  async function onSubmit(data: StoreUpdateInput) {
    const res = await fetch("/api/seller/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast({ title: "Store updated" });
    } else {
      toast({ title: "Could not update store", variant: "error" });
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>My Store Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">Store Name</label>
            <Input {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">City</label>
            <Input {...register("city")} />
            {errors.city && (
              <p className="text-xs text-destructive">{errors.city.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Description</label>
            <textarea
              rows={3}
              {...register("description")}
              className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Store"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
