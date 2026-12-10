"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { formatCurrency } from "@/lib/utilities/currency";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AdminReceiptRow {
  receiptId: string;
  orderId: string;
  orderNumber?: string;
  customerName?: string;
  referenceNumber: string;
  amountTransferred: number;
  expectedAmount?: number;
  transferDate: string;
  bankName?: string | null;
  status: string;
  reviewReason?: string | null;
}

export default function AdminPaymentsPage() {
  const [receipts, setReceipts] = useState<AdminReceiptRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/payments/receipts")
      .then((r) => (r.ok ? r.json() : { receipts: [] }))
      .then((d: { receipts?: AdminReceiptRow[] }) => setReceipts(d.receipts || []));
  }, []);

  async function handleReview(
    receiptId: string,
    decision: "APPROVED" | "REJECTED"
  ) {
    const reason = reasons[receiptId] || "";
    const res = await fetch("/api/admin/payments/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiptId, decision, reason }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({ title: "Review failed", description: json.error, variant: "error" });
      return;
    }
    setReceipts((prev) =>
      prev.map((r) =>
        r.receiptId === receiptId
          ? { ...r, status: decision, reviewReason: reason || null }
          : r
      )
    );
    toast({ title: `Payment ${decision.toLowerCase()}` });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Payment Receipt Verification
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Verify bank-transfer receipts before orders move to fulfillment. All decisions are logged to the immutable audit trail.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Order / Customer</th>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {receipts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    No payment receipts submitted yet.
                  </td>
                </tr>
              ) : (
                receipts.map((rec) => (
                  <tr key={rec.receiptId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{rec.orderNumber || rec.orderId}</p>
                      <p className="text-muted-foreground">{rec.customerName || "Customer"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono">{rec.referenceNumber}</p>
                      <p className="text-muted-foreground">{rec.transferDate}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatCurrency(rec.amountTransferred)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          rec.status === "APPROVED"
                            ? "success"
                            : rec.status === "REJECTED"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {rec.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {rec.status === "PENDING_VERIFICATION" ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <Input
                            placeholder="Reason (required if rejecting)"
                            value={reasons[rec.receiptId] || ""}
                            onChange={(e) =>
                              setReasons((prev) => ({
                                ...prev,
                                [rec.receiptId]: e.target.value,
                              }))
                            }
                            className="h-8 w-44 text-xs"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleReview(rec.receiptId, "APPROVED")}
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReview(rec.receiptId, "REJECTED")}
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">
                          {rec.reviewReason || "Reviewed"}
                        </span>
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
