"use client";

import { useEffect, useState } from "react";
import { ref, uploadBytes } from "firebase/storage";
import { Landmark, Receipt, UploadCloud } from "lucide-react";
import { useAuth } from "@/features/authentication/auth-context";
import { getFirebaseServices, isFirebaseConfigured } from "@/lib/firebase/client";
import { formatCurrency } from "@/lib/utilities/currency";
import { validateReceiptFile } from "@/lib/utilities/payment-guards";
import type { OrderSummary } from "@/types/marketplace";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface BankDetails {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  branch: string;
  instructions: string;
}

interface ReceiptRecord {
  receiptId: string;
  orderId: string;
  orderNumber?: string;
  referenceNumber: string;
  amountTransferred: number;
  transferDate: string;
  status: string;
  reviewReason?: string | null;
}

export default function AccountReceiptsPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [bankDetails, setBankDetails] = useState<BankDetails | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>([]);

  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [amountTransferred, setAmountTransferred] = useState("");
  const [transferDate, setTransferDate] = useState("");
  const [bankName, setBankName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/bank-details").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/customer/orders").then((r) => (r.ok ? r.json() : { orders: [] })),
      fetch("/api/payments/receipts").then((r) =>
        r.ok ? r.json() : { receipts: [] }
      ),
    ]).then(([bankRes, ordRes, recRes]) => {
      if (bankRes?.bankDetails) setBankDetails(bankRes.bankDetails);
      const list = (ordRes?.orders || []) as OrderSummary[];
      setOrders(list);
      const eligible = list.filter(
        (o) =>
          o.paymentStatus === "NOT_SUBMITTED" || o.paymentStatus === "REJECTED"
      );
      if (eligible[0]) {
        setSelectedOrderId(eligible[0].orderId);
        setAmountTransferred(String(eligible[0].totalAmount));
      }
      setReceipts((recRes?.receipts || []) as ReceiptRecord[]);
    });
  }, []);

  const eligibleOrders = orders.filter(
    (o) => o.paymentStatus === "NOT_SUBMITTED" || o.paymentStatus === "REJECTED"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !selectedOrderId || !file) {
      toast({
        title: "Missing fields",
        description: "Please select an order and attach your receipt image or PDF.",
        variant: "error",
      });
      return;
    }

    const fileCheck = validateReceiptFile(file.type, file.size);
    if (!fileCheck.valid) {
      toast({
        title: "Invalid receipt file",
        description: fileCheck.reason,
        variant: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const storagePath = `payment-receipts/${user.uid}/${selectedOrderId}/${Date.now()}-${file.name}`;

      if (
        isFirebaseConfigured() ||
        process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true"
      ) {
        const { storage } = getFirebaseServices();
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, file, { contentType: file.type });
      }

      const res = await fetch("/api/payments/receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrderId,
          referenceNumber,
          amountTransferred: Number(amountTransferred),
          transferDate,
          bankName: bankName || null,
          storagePath,
          mimeType: file.type,
          fileSize: file.size,
        }),
      });

      const json = (await res.json()) as { receiptId?: string; error?: string };
      if (!res.ok) {
        toast({
          title: "Submission failed",
          description: json.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Receipt submitted",
        description: "An administrator will verify your payment shortly.",
      });
      setReferenceNumber("");
      setFile(null);
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === selectedOrderId
            ? { ...o, paymentStatus: "PENDING_VERIFICATION", status: "PAYMENT_REVIEW" }
            : o
        )
      );
      setReceipts((prev) => [
        {
          receiptId: json.receiptId || String(Date.now()),
          orderId: selectedOrderId,
          referenceNumber,
          amountTransferred: Number(amountTransferred),
          transferDate,
          status: "PENDING_VERIFICATION",
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Payment Receipts &amp; Bank Transfer
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Upload bank-transfer or deposit receipts for your pending orders. All receipts are verified by an administrator.
        </p>
      </div>

      {bankDetails && (
        <Card className="bg-secondary/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary" />
              Official Bank Transfer Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 text-xs">
            <p>
              <strong>Bank:</strong> {bankDetails.bankName}
            </p>
            <p>
              <strong>Branch:</strong> {bankDetails.branch}
            </p>
            <p>
              <strong>Account Name:</strong> {bankDetails.accountHolderName}
            </p>
            <p>
              <strong>Account Number:</strong> {bankDetails.accountNumber}
            </p>
            <p className="sm:col-span-2 text-muted-foreground pt-1">
              {bankDetails.instructions}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-primary" />
            Upload Payment Receipt
          </CardTitle>
        </CardHeader>
        <CardContent>
          {eligibleOrders.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              You have no orders awaiting receipt submission.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Select Order</label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => {
                    setSelectedOrderId(e.target.value);
                    const ord = eligibleOrders.find(
                      (o) => o.orderId === e.target.value
                    );
                    if (ord) setAmountTransferred(String(ord.totalAmount));
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                >
                  {eligibleOrders.map((ord) => (
                    <option key={ord.orderId} value={ord.orderId}>
                      {ord.orderNumber} — {formatCurrency(ord.totalAmount)} ({ord.paymentStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Payment Reference Number
                </label>
                <Input
                  required
                  placeholder="e.g. TXN-998877"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Amount Transferred (LKR)
                </label>
                <Input
                  required
                  type="number"
                  step="0.01"
                  value={amountTransferred}
                  onChange={(e) => setAmountTransferred(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Transfer Date</label>
                <Input
                  required
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Your Bank Name (Optional)
                </label>
                <Input
                  placeholder="e.g. Commercial Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">
                  Receipt File (JPG, PNG, WebP, or PDF — max 5 MB)
                </label>
                <input
                  type="file"
                  required
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:text-xs file:font-medium file:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Uploading Receipt..." : "Submit Receipt for Verification"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary" />
            Submitted Receipts History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {receipts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No receipts uploaded yet.
            </p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {receipts.map((rec) => (
                <div
                  key={rec.receiptId}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div>
                    <p className="font-semibold">
                      Ref: {rec.referenceNumber} ({rec.orderNumber || rec.orderId})
                    </p>
                    <p className="text-muted-foreground">
                      {formatCurrency(rec.amountTransferred)} • {rec.transferDate}
                    </p>
                    {rec.reviewReason && rec.status === "REJECTED" && (
                      <p className="text-destructive mt-0.5">
                        Reason: {rec.reviewReason}
                      </p>
                    )}
                  </div>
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
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
