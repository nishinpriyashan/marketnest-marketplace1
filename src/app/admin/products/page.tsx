"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, Check, Flame, Plus, Search, Sparkles, X } from "lucide-react";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { formatCurrency } from "@/lib/utilities/currency";
import type { ProductSummary } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  // New Product Form State
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(INITIAL_CATEGORIES[0]!.id);
  const [brand, setBrand] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [discountType, setDiscountType] = useState<"none" | "percentage" | "fixed">("none");
  const [discountValue, setDiscountValue] = useState("0");
  const [stock, setStock] = useState("10");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isFlashDeal, setIsFlashDeal] = useState(false);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d: { products?: ProductSummary[] }) => setProducts(d.products || []));
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.storeName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, statusFilter]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          brand: brand || null,
          sku,
          price: Number(price),
          discountType,
          discountValue: Number(discountValue || 0),
          stock: Number(stock || 0),
          description,
          isFeatured,
          isFlashDeal,
          status: "active",
        }),
      });
      const json = (await res.json()) as {
        product?: ProductSummary;
        error?: string;
      };
      if (!res.ok) {
        toast({
          title: "Could not create product",
          description: json.error,
          variant: "error",
        });
        return;
      }
      if (json.product) {
        setProducts((prev) => [json.product!, ...prev]);
      }
      setShowCreateForm(false);
      setTitle("");
      setBrand("");
      setSku("");
      setPrice("");
      setDescription("");
      toast({ title: "Product created", description: title });
    } finally {
      setSubmitting(false);
    }
  }

  async function patchProduct(
    productId: string,
    payload: Partial<{
      status: ProductSummary["status"];
      isFeatured: boolean;
      isFlashDeal: boolean;
    }>
  ) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, ...payload }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.productId === productId ? { ...p, ...payload } : p))
      );
      toast({ title: "Product updated" });
    } else {
      toast({ title: "Update failed", variant: "error" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Product Management ({products.length})
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Add, approve, feature, flash-deal, or suspend marketplace products.
          </p>
        </div>
        <Button onClick={() => setShowCreateForm((v) => !v)}>
          {showCreateForm ? (
            <>
              <X className="h-4 w-4" /> Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add Product
            </>
          )}
        </Button>
      </div>

      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add New Product (LKR)</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreateProduct}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Product Title</label>
                <Input
                  required
                  placeholder="e.g. Sony WH-1000XM5 Headphones"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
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
                <label className="text-xs font-medium">Brand</label>
                <Input
                  placeholder="e.g. Sony"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">SKU</label>
                <Input
                  required
                  placeholder="e.g. MN-SONY-01"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Stock Quantity</label>
                <Input
                  required
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Price (LKR)</label>
                <Input
                  required
                  type="number"
                  step="0.01"
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Discount Type</label>
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(
                      e.target.value as "none" | "percentage" | "fixed"
                    )
                  }
                  className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                >
                  <option value="none">None</option>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (LKR)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Discount Value</label>
                <Input
                  type="number"
                  min={0}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                />
              </div>

              <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                <label className="text-xs font-medium">Description</label>
                <textarea
                  required
                  rows={3}
                  minLength={15}
                  placeholder="Detailed product description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Mark as Featured
                </label>
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFlashDeal}
                    onChange={(e) => setIsFlashDeal(e.target.checked)}
                  />
                  Include in Flash Deals
                </label>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : "Save & Publish"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
          <Input
            placeholder="Search by title, SKU, or store..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-border bg-card px-3 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending_review">Pending Review</option>
          <option value="archived">Archived</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Store</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Highlights</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No products match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.productId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-muted-foreground font-mono">
                        {p.sku} • {p.categoryId}
                      </p>
                    </td>
                    <td className="px-4 py-3">{p.storeName}</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatCurrency(p.effectivePrice)}
                    </td>
                    <td className="px-4 py-3">{p.stock}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          p.status === "active"
                            ? "success"
                            : p.status === "rejected"
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 space-x-1">
                      <Button
                        size="sm"
                        variant={p.isFeatured ? "default" : "outline"}
                        onClick={() =>
                          patchProduct(p.productId, {
                            isFeatured: !p.isFeatured,
                          })
                        }
                        title="Toggle Featured"
                      >
                        <Sparkles className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant={p.isFlashDeal ? "accent" : "outline"}
                        onClick={() =>
                          patchProduct(p.productId, {
                            isFlashDeal: !p.isFlashDeal,
                          })
                        }
                        title="Toggle Flash Deal"
                      >
                        <Flame className="h-3 w-3" />
                      </Button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      {p.status !== "active" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            patchProduct(p.productId, { status: "active" })
                          }
                        >
                          <Check className="h-3.5 w-3.5" /> Activate
                        </Button>
                      )}
                      {p.status !== "archived" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            patchProduct(p.productId, { status: "archived" })
                          }
                        >
                          <Archive className="h-3.5 w-3.5" /> Archive
                        </Button>
                      )}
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
