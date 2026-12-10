"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, ShieldCheck, Store } from "lucide-react";
import {
  sellerApplicationSchema,
  type SellerApplicationInput,
} from "@/lib/validations/auth";
import { useAuth } from "@/features/authentication/auth-context";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SellerRegisterPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SellerApplicationInput>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: {
      businessType: "individual",
      email: user?.email || "",
    },
  });

  async function onSubmit(data: SellerApplicationInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/sellers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as {
        applicationId?: string;
        error?: string;
      };
      if (!res.ok) {
        setServerError(json.error || "Unable to submit application");
        return;
      }
      setSubmittedId(json.applicationId || "submitted");
      toast({
        title: "Application submitted",
        description: "Our Super Admin team will review your store application.",
      });
    } catch {
      setServerError("Network error while submitting application.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <div className="space-y-2">
        <Badge variant="accent">Seller Onboarding</Badge>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
          <Store className="h-7 w-7 text-primary" />
          Open Your Store on MarketNest
        </h1>
        <p className="text-sm text-muted-foreground">
          Submit your business verification details below. All seller stores require administrator approval before becoming publicly visible.
        </p>
      </div>

      {!user && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-center justify-between gap-4">
          <span>Please sign in with a customer account first to apply as a seller.</span>
          <Link href="/auth/login">
            <Button size="sm">Sign In</Button>
          </Link>
        </div>
      )}

      {submittedId ? (
        <Card className="p-8 text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h2 className="text-xl font-bold">Application Received</h2>
          <p className="text-sm text-muted-foreground">
            Reference ID: <span className="font-mono font-semibold">{submittedId}</span>.
            You will receive a notification once an administrator reviews your application.
          </p>
          <Link href="/" className="inline-block pt-2">
            <Button>Return to Marketplace</Button>
          </Link>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Business &amp; Verification Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {serverError && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Store / Business Name</label>
                <Input placeholder="e.g. Ceylon Tech Hub" {...register("businessName")} />
                {errors.businessName && (
                  <p className="text-xs text-destructive">{errors.businessName.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Business Type</label>
                <select
                  {...register("businessType")}
                  className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                >
                  <option value="individual">Individual / Sole Proprietor</option>
                  <option value="company">Registered Company (PVT LTD)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">NIC or Business Reg (BR) Number</label>
                <Input placeholder="e.g. 199512345678 / PV001234" {...register("nicOrBrNumber")} />
                {errors.nicOrBrNumber && (
                  <p className="text-xs text-destructive">{errors.nicOrBrNumber.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Business Email</label>
                <Input type="email" placeholder="store@example.com" {...register("email")} />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Contact Phone</label>
                <Input placeholder="+94 77 123 4567" {...register("phone")} />
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Business Address</label>
                <Input placeholder="123 Galle Road" {...register("address")} />
                {errors.address && (
                  <p className="text-xs text-destructive">{errors.address.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">City</label>
                <Input placeholder="Colombo" {...register("city")} />
                {errors.city && (
                  <p className="text-xs text-destructive">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Store Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the products you plan to sell on MarketNest..."
                  {...register("storeDescription")}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
                {errors.storeDescription && (
                  <p className="text-xs text-destructive">
                    {errors.storeDescription.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 pt-2">
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !user}>
                  {isSubmitting ? "Submitting Application..." : "Submit Seller Application"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
