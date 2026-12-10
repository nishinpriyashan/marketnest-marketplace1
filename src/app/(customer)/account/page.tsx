"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Package,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { formatCurrency } from "@/lib/utilities/currency";
import { useWishlistStore } from "@/stores/wishlist.store";
import type { OrderSummary } from "@/types/marketplace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerOverviewPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const wishlistCount = useWishlistStore((s) => s.items.length);

  useEffect(() => {
    fetch("/api/customer/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data: { orders?: OrderSummary[] }) => {
        setOrders(data.orders || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) =>
    ["PENDING_PAYMENT", "PAYMENT_REVIEW", "PROCESSING", "PACKED", "SHIPPED"].includes(
      o.status
    )
  ).length;
  const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;
  const cancelledOrders = orders.filter((o) => o.status === "CANCELLED").length;

  const chartData = [
    { stage: "Placed", count: totalOrders },
    {
      stage: "Review",
      count: orders.filter((o) => o.paymentStatus === "PENDING_VERIFICATION").length,
    },
    {
      stage: "Approved",
      count: orders.filter((o) => o.paymentStatus === "APPROVED").length,
    },
    { stage: "Delivered", count: completedOrders },
  ];

  const topProducts = DEV_SEED_PRODUCTS.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card className="hover:-translate-y-0.5 hover:shadow-md transition-all">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-primary shrink-0">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-medium">Total Orders</p>
              <p className="text-xl font-bold">{totalOrders}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md transition-all">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-medium">Pending</p>
              <p className="text-xl font-bold">{pendingOrders}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md transition-all">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-medium">Completed</p>
              <p className="text-xl font-bold">{completedOrders}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md transition-all">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-destructive shrink-0">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-medium">Cancelled</p>
              <p className="text-xl font-bold">{cancelledOrders}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:-translate-y-0.5 hover:shadow-md transition-all col-span-2 md:col-span-1">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600 shrink-0">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-medium">Wishlist</p>
              <p className="text-xl font-bold">{wishlistCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main 12-Col Dashboard Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Track My Orders Chart + Latest Payments Table */}
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Track My Orders</CardTitle>
              <Link href="/account/orders" className="text-xs text-primary hover:underline">
                View Timeline
              </Link>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e7ec" />
                  <XAxis dataKey="stage" fontSize={12} />
                  <YAxis fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#2563eb"
                    fill="#2563eb"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                Latest Orders &amp; Payments
              </CardTitle>
              <Link href="/account/orders" className="text-xs text-primary hover:underline">
                View All
              </Link>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              {loading ? (
                <p className="p-5 text-xs text-muted-foreground">Loading orders...</p>
              ) : orders.length === 0 ? (
                <div className="p-6 text-center space-y-2 text-xs text-muted-foreground">
                  <p>No orders placed yet.</p>
                  <Link href="/products">
                    <Button size="sm">Start Shopping</Button>
                  </Link>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-secondary/60 text-left">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Order ID</th>
                      <th className="px-4 py-3 font-semibold">Store</th>
                      <th className="px-4 py-3 font-semibold">Total</th>
                      <th className="px-4 py-3 font-semibold">Payment</th>
                      <th className="px-4 py-3 font-semibold text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.slice(0, 5).map((ord) => (
                      <tr key={ord.orderId}>
                        <td className="px-4 py-3 font-semibold">{ord.orderNumber}</td>
                        <td className="px-4 py-3">{ord.storeName}</td>
                        <td className="px-4 py-3 font-bold text-primary">
                          {formatCurrency(ord.totalAmount)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              ord.paymentStatus === "APPROVED"
                                ? "success"
                                : ord.paymentStatus === "REJECTED"
                                ? "destructive"
                                : "warning"
                            }
                          >
                            {ord.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/account/orders/${ord.orderId}`}
                            className="text-primary font-semibold hover:underline"
                          >
                            Track →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 4 Cols: Promo Banner + Top Selling Products */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-navy via-navy-secondary to-primary p-6 text-white space-y-3 shadow-md">
            <Badge variant="accent">Flash Deals</Badge>
            <h3 className="text-xl font-bold leading-snug">
              Save up to 20% on Flagship Tech
            </h3>
            <p className="text-xs text-slate-200">
              Limited-time Sri Lanka offers verified by MarketNest.
            </p>
            <Link href="/flash-deals" className="inline-block pt-1">
              <Button size="sm" variant="accent" className="rounded-full px-5">
                Shop Now <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topProducts.map((p) => (
                <Link
                  key={p.productId}
                  href={`/products/${p.slug}`}
                  className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-secondary/70 transition-colors"
                >
                  {p.images[0] && (
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="h-11 w-11 rounded-lg object-cover bg-secondary shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{p.title}</p>
                    <p className="text-[11px] font-bold text-primary">
                      {formatCurrency(p.effectivePrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
