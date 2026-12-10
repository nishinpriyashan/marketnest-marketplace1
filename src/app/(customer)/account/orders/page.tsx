"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utilities/currency";
import type { OrderSummary } from "@/types/marketplace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customer/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data: { orders?: OrderSummary[] }) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">
        My Orders &amp; Tracking
      </h1>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="font-semibold">No orders found</p>
          <Link href="/products">
            <Button>Browse Marketplace</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <Card key={ord.orderId}>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base">{ord.orderNumber}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Store: {ord.storeName} • Ref: {ord.checkoutGroupId}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{ord.status}</Badge>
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
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs border-t border-border pt-3">
                <span>{ord.itemCount} item(s)</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-primary">
                    {formatCurrency(ord.totalAmount)}
                  </span>
                  <Link href={`/account/orders/${ord.orderId}`}>
                    <Button variant="outline" size="sm">
                      Track Order
                    </Button>
                  </Link>
                  {ord.paymentStatus === "NOT_SUBMITTED" && (
                    <Link href="/account/receipts">
                      <Button size="sm">Upload Receipt</Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
