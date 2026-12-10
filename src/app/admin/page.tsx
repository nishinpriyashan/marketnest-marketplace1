"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CheckSquare,
  Package,
  Receipt,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utilities/currency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminOverviewData {
  metrics: {
    totalCustomers: number;
    activeCustomers: number;
    totalSellers: number;
    pendingSellerApplications: number;
    totalProducts: number;
    totalOrders: number;
    approvedRevenue: number;
    pendingRevenue: number;
    pendingPaymentVerifications: number;
    completedOrders: number;
    cancelledOrders: number;
    lowStockProducts: number;
  };
  orderStatusDistribution: Array<{ status: string; count: number }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [range, setRange] = useState("30d");

  useEffect(() => {
    fetch(`/api/admin/overview?range=${range}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: AdminOverviewData | null) => {
        if (d) setData(d);
      });
  }, [range]);

  const m = data?.metrics;

  const revenueChart = [
    { name: "Approved Revenue", amount: m?.approvedRevenue ?? 0 },
    { name: "Pending Verification", amount: m?.pendingRevenue ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Platform Overview
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Real-time marketplace metrics calculated from Firestore records.
          </p>
        </div>

        <select
          aria-label="Date range"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-medium"
        >
          <option value="today">Today</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <Users className="h-4 w-4 text-primary" />
            <CardTitle className="text-xs text-muted-foreground">
              Customers (Active / Total)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {m?.activeCustomers ?? 0} / {m?.totalCustomers ?? 0}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Store className="h-4 w-4 text-accent" />
            <CardTitle className="text-xs text-muted-foreground">
              Sellers / Pending Apps
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {m?.totalSellers ?? 0} /{" "}
            <Link href="/admin/seller-applications" className="text-accent underline">
              {m?.pendingSellerApplications ?? 0}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Banknote className="h-4 w-4 text-emerald-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Approved Revenue (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold text-emerald-600">
            {formatCurrency(m?.approvedRevenue ?? 0)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Receipt className="h-4 w-4 text-amber-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Pending Payment Reviews
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            <Link href="/admin/payments" className="text-amber-600 underline">
              {m?.pendingPaymentVerifications ?? 0}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Package className="h-4 w-4 text-primary" />
            <CardTitle className="text-xs text-muted-foreground">
              Total Products (Low Stock)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {m?.totalProducts ?? 0} ({m?.lowStockProducts ?? 0})
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <ShoppingCart className="h-4 w-4 text-primary" />
            <CardTitle className="text-xs text-muted-foreground">
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {m?.totalOrders ?? 0}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CheckSquare className="h-4 w-4 text-emerald-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Completed / Cancelled
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {m?.completedOrders ?? 0} / {m?.cancelledOrders ?? 0}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Banknote className="h-4 w-4 text-amber-600" />
            <CardTitle className="text-xs text-muted-foreground">
              Pending Payment Value
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold text-amber-600">
            {formatCurrency(m?.pendingRevenue ?? 0)}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Approved Sales vs Pending Payments (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.orderStatusDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" fontSize={10} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
