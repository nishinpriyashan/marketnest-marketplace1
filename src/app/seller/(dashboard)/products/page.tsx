"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Archive, PlusCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utilities/currency";
import type { ProductSummary } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/seller/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d: { products?: ProductSummary[] }) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleArchive(productId: string) {
    const res = await fetch(`/api/seller/products/${productId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.productId === productId ? { ...p, status: "archived" } : p
        )
      );
      toast({ title: "Product archived" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Products</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {products.length} product(s) in your catalog
          </p>
        </div>
        <Link href="/seller/products/new">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading products...</p>
      ) : products.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <p className="font-semibold">No products yet</p>
          <Link href="/seller/products/new">
            <Button>Create Your First Product</Button>
          </Link>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-secondary/60 text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.productId}>
                    <td className="px-4 py-3 font-medium">{p.title}</td>
                    <td className="px-4 py-3 font-mono">{p.sku}</td>
                    <td className="px-4 py-3 font-semibold text-primary">
                      {formatCurrency(p.effectivePrice)}
                    </td>
                    <td className="px-4 py-3">{p.stock}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={p.status === "active" ? "success" : "outline"}
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status !== "archived" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleArchive(p.productId)}
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Archive
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
