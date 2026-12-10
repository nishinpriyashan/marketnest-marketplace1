"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface InventoryRow {
  productId: string;
  title: string;
  sku: string;
  stock: number;
  status: string;
}

export default function SellerInventoryPage() {
  const [items, setItems] = useState<InventoryRow[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/seller/inventory")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d: { items?: InventoryRow[] }) => setItems(d.items || []));
  }, []);

  async function adjustStock(productId: string, delta: number) {
    const res = await fetch("/api/seller/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        delta,
        type: delta > 0 ? "RESTOCK" : "ADJUSTMENT",
        note: delta > 0 ? "Manual restock" : "Manual stock reduction",
      }),
    });
    const json = (await res.json()) as { stock?: number; error?: string };
    if (!res.ok) {
      toast({
        title: "Adjustment rejected",
        description: json.error,
        variant: "error",
      });
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, stock: json.stock ?? i.stock } : i
      )
    );
    toast({ title: "Inventory updated", description: `New stock: ${json.stock}` });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Inventory Management
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Atomic stock adjustments with negative-inventory protection and movement logging.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Available Stock</th>
                <th className="px-4 py-3 font-semibold">Alert</th>
                <th className="px-4 py-3 font-semibold text-right">
                  Quick Adjust
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    No inventory items found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.productId}>
                    <td className="px-4 py-3 font-medium">{item.title}</td>
                    <td className="px-4 py-3 font-mono">{item.sku}</td>
                    <td className="px-4 py-3 font-bold">{item.stock}</td>
                    <td className="px-4 py-3">
                      {item.stock <= 0 ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : item.stock <= 5 ? (
                        <Badge variant="warning">Low Stock</Badge>
                      ) : (
                        <Badge variant="success">Healthy</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => adjustStock(item.productId, -1)}
                      >
                        <Minus className="h-3 w-3" /> 1
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => adjustStock(item.productId, 5)}
                      >
                        <Plus className="h-3 w-3" /> 5
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
