"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Trash2 } from "lucide-react";
import { addressSchema, type AddressInput } from "@/lib/validations/customer";
import type { ShippingAddress } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: { district: "Colombo" },
  });

  useEffect(() => {
    fetch("/api/customer/addresses")
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((data: { addresses?: ShippingAddress[] }) =>
        setAddresses(data.addresses || [])
      );
  }, []);

  async function onSubmit(data: AddressInput) {
    const res = await fetch("/api/customer/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const json = (await res.json()) as { address: ShippingAddress };
      setAddresses((prev) => [json.address, ...prev]);
      reset();
      toast({ title: "Address saved" });
    } else {
      toast({ title: "Failed to save address", variant: "error" });
    }
  }

  async function handleDelete(addressId: string) {
    const res = await fetch(`/api/customer/addresses?id=${addressId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.addressId !== addressId));
      toast({ title: "Address removed" });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Saved Addresses</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((addr) => (
          <Card key={addr.addressId}>
            <CardContent className="p-4 flex items-start justify-between gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-sm flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  {addr.fullName}
                </p>
                <p className="text-muted-foreground">{addr.addressLine1}</p>
                <p className="text-muted-foreground">
                  {addr.city}, {addr.district} {addr.postalCode}
                </p>
                <p className="text-muted-foreground">{addr.phone}</p>
              </div>
              {addr.addressId && (
                <button
                  type="button"
                  onClick={() => handleDelete(addr.addressId!)}
                  className="text-muted-foreground hover:text-destructive p-1"
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Delivery Address</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Full Name</label>
              <Input {...register("fullName")} />
              {errors.fullName && (
                <p className="text-xs text-destructive">{errors.fullName.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Phone</label>
              <Input {...register("phone")} />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium">Address Line 1</label>
              <Input {...register("addressLine1")} />
              {errors.addressLine1 && (
                <p className="text-xs text-destructive">
                  {errors.addressLine1.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">City</label>
              <Input {...register("city")} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">District</label>
              <Input {...register("district")} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Postal Code</label>
              <Input {...register("postalCode")} />
            </div>
            <div className="sm:col-span-2 pt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Address"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
