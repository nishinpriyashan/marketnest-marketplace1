"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { OrderSummary } from "@/types/marketplace";
import { formatCurrency } from "@/lib/utilities/currency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerAnalyticsPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);

  useEffect(() => {
    fetch("/api/seller/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: OrderSummary[] }) => setOrders(d.orders || []));
  }, []);

  const approvedTotal = orders
    .filter((o) => o.paymentStatus === "APPROVED")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingTotal = orders
    .filter((o) => o.paymentStatus !== "APPROVED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const chartData = [
    { name: "Approved Revenue", amount: approvedTotal },
    { name: "Pending Payments", amount: pendingTotal },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Sales Analytics</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted-foreground">
              Approved Sales (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-emerald-600">
            {formatCurrency(approvedTotal)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-muted-foreground">
              Pending Payment Orders (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-amber-600">
            {formatCurrency(pendingTotal)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Revenue Breakdown (Approved vs Pending)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
