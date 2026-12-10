"use client";

import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface PromoRow {
  promotionId: string;
  type: string;
  code: string | null;
  title: string;
  discountType: string;
  discountValue: number;
  isActive: boolean;
}

export default function AdminPromotionsPage() {
  const [promos, setPromos] = useState<PromoRow[]>([]);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountValue, setDiscountValue] = useState("10");
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/admin/promotions")
      .then((r) => (r.ok ? r.json() : { promotions: [] }))
      .then((d: { promotions?: PromoRow[] }) => setPromos(d.promotions || []));
  }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "COUPON",
        title,
        code,
        discountType: "percentage",
        discountValue: Number(discountValue),
      }),
    });
    const json = (await res.json()) as { promotion?: PromoRow; error?: string };
    if (!res.ok) {
      toast({ title: "Failed", description: json.error, variant: "error" });
      return;
    }
    if (json.promotion) {
      setPromos((prev) => [json.promotion!, ...prev]);
    }
    setTitle("");
    setCode("");
    toast({ title: "Promotion created" });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <Tag className="h-6 w-6 text-accent" />
        Promotions &amp; Coupons
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create Coupon Code</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createCoupon} className="grid gap-3 sm:grid-cols-4">
            <Input
              required
              placeholder="Campaign Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input
              required
              placeholder="Code (e.g. AVURUDU10)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Input
              required
              type="number"
              placeholder="Discount %"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
            />
            <Button type="submit">Create Coupon</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-xs">
          {promos.length === 0 ? (
            <p className="py-4 text-muted-foreground">
              Default server coupon <code className="font-mono">WELCOME5</code> (5% off) is active. Create custom campaigns above.
            </p>
          ) : (
            promos.map((p) => (
              <div key={p.promotionId} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-muted-foreground">
                    Code: {p.code || "N/A"} • {p.discountValue}% off
                  </p>
                </div>
                <Badge variant={p.isActive ? "success" : "outline"}>
                  {p.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
