"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  bankDetailsSchema,
  type BankDetailsInput,
} from "@/lib/validations/payment";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BankDetailsInput>({
    resolver: zodResolver(bankDetailsSchema),
  });

  useEffect(() => {
    fetch("/api/admin/bank-details")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { bankDetails?: BankDetailsInput } | null) => {
        if (d?.bankDetails) reset(d.bankDetails);
      });
  }, [reset]);

  async function onSubmit(data: BankDetailsInput) {
    const res = await fetch("/api/admin/bank-details", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast({ title: "Bank transfer settings saved" });
    } else {
      toast({ title: "Failed to save settings", variant: "error" });
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Platform Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Manual Bank Transfer Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium">Bank Name</label>
              <Input {...register("bankName")} />
              {errors.bankName && (
                <p className="text-xs text-destructive">{errors.bankName.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Account Holder Name</label>
              <Input {...register("accountHolderName")} />
              {errors.accountHolderName && (
                <p className="text-xs text-destructive">
                  {errors.accountHolderName.message}
                </p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium">Account Number</label>
                <Input {...register("accountNumber")} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Branch</label>
                <Input {...register("branch")} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Payment Instructions</label>
              <textarea
                rows={3}
                {...register("instructions")}
                className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Bank Details"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
