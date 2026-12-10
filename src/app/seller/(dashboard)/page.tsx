"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  Clock,
  Package,
  PlusCircle,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "@/lib/utilities/currency";
import type { OrderSummary, ProductSummary } from "@/types/marketplace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerOverviewPage() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/seller/products").then((r) => (r.ok ? r.json() : { products: [] })),
      fetch("/api/seller/orders").then((r) => (r.ok ? r.json() : { orders: [] })),
    ]).then(([pData, oData]: [{ products?: ProductSummary[] }, { orders?: OrderSummary[] }]) => {
      setProducts(pData.products || []);
      setOrders(oData.orders || []);
    });
  }, []);

  const activeProducts = products.filter((p) => p.status === "active").length;
  const outOfStock = products.filter((p) => p.stock <= 0).length;
  const lowStockItems = products.filter((p) => p.stock > 0 && p.stock <= 5);
  const pendingOrders = orders.filter((o) =>
    ["PENDING_PAYMENT", "PAYMENT_REVIEW", "PAYMENT_APPROVED", "PROCESSING"].includes(o.status)
  ).length;
  const approvedSales = orders
    .filter((o) => o.paymentStatus === "APPROVED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Seller Overview</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Monitor your store performance, inventory health, and incoming orders.
          </p>
        </div>
        <Link href="/seller/products/new">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <Package className="h-5 w-5 text-primary" />
            <CardTitle className="text-xs text-muted-foreground">
              Active / Total Products
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {activeProducts} / {products.length}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Out of Stock
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{outOfStock}</CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <CardTitle className="text-xs text-muted-foreground">
              Pending / Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {pendingOrders} / {orders.length}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Banknote className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Approved Sales (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {formatCurrency(approvedSales)}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Low-Stock Alerts</CardTitle>
            <Link href="/seller/inventory" className="text-xs text-primary hover:underline">
              Manage Inventory
            </Link>
          </CardHeader>
          <CardContent>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No low-stock products right now.
              </p>
            ) : (
              <ul className="divide-y divide-border text-xs">
                {lowStockItems.map((p) => (
                  <li key={p.productId} className="flex items-center justify-between py-2.5">
                    <span className="font-medium truncate">{p.title}</span>
                    <Badge variant="warning">{p.stock} left</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Recent Orders
            </CardTitle>
            <Link href="/seller/orders" className="text-xs text-primary hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No incoming orders yet.
              </p>
            ) : (
              <ul className="divide-y divide-border text-xs">
                {orders.slice(0, 5).map((o) => (
                  <li key={o.orderId} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold">{o.orderNumber}</p>
                      <p className="text-muted-foreground">{o.itemCount} item(s)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{o.status}</Badge>
                      <span className="font-bold">{formatCurrency(o.totalAmount)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
