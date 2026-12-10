"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utilities/currency";
import type { OrderSummary } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/seller/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: OrderSummary[] }) => setOrders(d.orders || []));
  }, []);

  async function updateStatus(orderId: string, nextStatus: string) {
    const res = await fetch("/api/seller/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, nextStatus }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({
        title: "Cannot update order",
        description: json.error,
        variant: "error",
      });
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? { ...o, status: nextStatus as OrderSummary["status"] }
          : o
      )
    );
    toast({ title: "Order updated", description: `Status: ${nextStatus}` });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Incoming Orders</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Orders can be packed and shipped once payment is approved by an administrator.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Order #</th>
                <th className="px-4 py-3 font-semibold">Items</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No incoming orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.orderId}>
                    <td className="px-4 py-3 font-semibold">{ord.orderNumber}</td>
                    <td className="px-4 py-3">{ord.itemCount}</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          ord.paymentStatus === "APPROVED" ? "success" : "warning"
                        }
                      >
                        {ord.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{ord.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      {ord.paymentStatus === "APPROVED" &&
                        ord.status === "PAYMENT_APPROVED" && (
                          <Button
                            size="sm"
                            onClick={() => updateStatus(ord.orderId, "PACKED")}
                          >
                            Mark Packed
                          </Button>
                        )}
                      {ord.status === "PACKED" && (
                        <Button
                          size="sm"
                          onClick={() => updateStatus(ord.orderId, "SHIPPED")}
                        >
                          Mark Shipped
                        </Button>
                      )}
                      {ord.status === "SHIPPED" && (
                        <Button
                          size="sm"
                          onClick={() => updateStatus(ord.orderId, "DELIVERED")}
                        >
                          Mark Delivered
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
