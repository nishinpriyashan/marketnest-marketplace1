"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Package, RotateCcw, XCircle } from "lucide-react";
import type { OrderStatus } from "@/constants/marketplace";
import { formatCurrency } from "@/lib/utilities/currency";
import {
  canCustomerCancelOrder,
  canCustomerRequestReturn,
  ORDER_TIMELINE_STEPS,
} from "@/lib/utilities/order-lifecycle";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface OrderDetailRecord {
  orderId: string;
  orderNumber: string;
  checkoutGroupId: string;
  storeName: string;
  status: OrderStatus;
  paymentStatus: string;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    city: string;
    district: string;
    postalCode: string;
  };
  statusHistory?: Array<{
    status: string;
    note: string;
    timestamp: string;
  }>;
}

interface OrderLineItem {
  orderItemId: string;
  title: string;
  sku: string;
  variantLabel?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { toast } = useToast();
  const [order, setOrder] = useState<OrderDetailRecord | null>(null);
  const [items, setItems] = useState<OrderLineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { order?: OrderDetailRecord; items?: OrderLineItem[] } | null) => {
        if (d?.order) setOrder(d.order);
        if (d?.items) setItems(d.items);
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAction(endpoint: "cancel" | "return") {
    if (!reason.trim()) {
      toast({
        title: "Reason required",
        description: "Please enter a brief reason.",
        variant: "error",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${id}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const json = (await res.json()) as { status?: OrderStatus; error?: string };
      if (!res.ok) {
        toast({ title: "Action failed", description: json.error, variant: "error" });
        return;
      }
      setOrder((prev) =>
        prev && json.status ? { ...prev, status: json.status } : prev
      );
      setReason("");
      toast({
        title:
          endpoint === "cancel" ? "Order cancelled" : "Return request submitted",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading order details...</p>;
  }

  if (!order) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="font-semibold">Order not found</p>
        <Link href="/account/orders">
          <Button variant="outline">Back to My Orders</Button>
        </Link>
      </Card>
    );
  }

  const currentStepIdx = ORDER_TIMELINE_STEPS.indexOf(order.status);
  const canCancel = canCustomerCancelOrder(order.status).allowed;
  const canReturn = canCustomerRequestReturn(order.status).allowed;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/account/orders" className="text-xs text-primary hover:underline">
            ← Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold tracking-tight mt-1">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-muted-foreground">
            Store: {order.storeName} • Checkout Ref: {order.checkoutGroupId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{order.status}</Badge>
          <Badge variant={order.paymentStatus === "APPROVED" ? "success" : "warning"}>
            {order.paymentStatus}
          </Badge>
        </div>
      </div>

      {/* Visual Tracking Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            Order Tracking Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {ORDER_TIMELINE_STEPS.map((step, idx) => {
              const reached = currentStepIdx >= idx;
              return (
                <div
                  key={step}
                  className={`rounded-xl border p-2.5 text-center text-[10px] font-medium ${
                    reached
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {reached ? (
                    <CheckCircle2 className="h-4 w-4 mx-auto mb-1" />
                  ) : (
                    <Clock className="h-4 w-4 mx-auto mb-1 opacity-40" />
                  )}
                  <span className="block truncate">{step.replace(/_/g, " ")}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Items & Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items ({items.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border text-xs">
            {items.map((item) => (
              <div key={item.orderItemId} className="py-2.5 flex justify-between gap-2">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-muted-foreground">
                    {item.quantity} × {formatCurrency(item.unitPrice)}
                    {item.variantLabel ? ` • ${item.variantLabel}` : ""}
                  </p>
                </div>
                <span className="font-bold">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
            <div className="pt-3 space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-primary pt-1">
                <span>Total</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Delivery Address &amp; History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-0.5 text-muted-foreground">
              <p className="font-semibold text-foreground">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.addressLine1}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.district}{" "}
                {order.shippingAddress?.postalCode}
              </p>
              <p>{order.shippingAddress?.phone}</p>
            </div>

            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="border-t border-border pt-3 space-y-2">
                <p className="font-semibold">Status Log</p>
                <ul className="space-y-1.5 text-muted-foreground">
                  {order.statusHistory.map((h, i) => (
                    <li key={i}>
                      <strong className="text-foreground">{h.status}</strong> — {h.note}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cancel or Return Request */}
      {(canCancel || canReturn) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {canCancel ? "Cancel Order" : "Request a Return"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder={
                canCancel
                  ? "Reason for cancellation..."
                  : "Reason for return request..."
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {canCancel ? (
              <Button
                variant="destructive"
                disabled={submitting}
                onClick={() => handleAction("cancel")}
              >
                <XCircle className="h-4 w-4" />
                Cancel Order
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={submitting}
                onClick={() => handleAction("return")}
              >
                <RotateCcw className="h-4 w-4" />
                Request Return
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
