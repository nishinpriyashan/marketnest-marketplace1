import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";
import { canReviewPayment } from "@/lib/utilities/payment-guards";
import { paymentReviewSchema } from "@/lib/validations/payment";

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = paymentReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review payload" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const receiptRef = db.collection("paymentReceipts").doc(parsed.data.receiptId);

  try {
    await db.runTransaction(async (tx) => {
      const receiptSnap = await tx.get(receiptRef);
      if (!receiptSnap.exists) {
        throw new Error("Payment receipt not found");
      }
      const receipt = receiptSnap.data()!;
      const check = canReviewPayment(user.role, receipt.status as string);
      if (!check.allowed) {
        throw new Error(check.reason || "Cannot review receipt");
      }

      const orderRef = db.collection("orders").doc(receipt.orderId as string);
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        throw new Error("Associated order not found");
      }

      const isApproved = parsed.data.decision === "APPROVED";
      const nextOrderStatus = isApproved ? "PAYMENT_APPROVED" : "PENDING_PAYMENT";
      const nextPaymentStatus = isApproved ? "APPROVED" : "REJECTED";

      tx.update(receiptRef, {
        status: parsed.data.decision,
        reviewedBy: user.uid,
        reviewReason: parsed.data.reason || (isApproved ? "Verified by admin" : null),
        reviewedAt: FieldValue.serverTimestamp(),
      });

      tx.update(orderRef, {
        paymentStatus: nextPaymentStatus,
        status: nextOrderStatus,
        statusHistory: FieldValue.arrayUnion({
          status: nextOrderStatus,
          changedBy: user.uid,
          role: user.role,
          note: isApproved
            ? "Payment receipt approved by Super Admin"
            : `Payment receipt rejected: ${parsed.data.reason}`,
          timestamp: new Date().toISOString(),
        }),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("auditLogs").doc(), {
        actorId: user.uid,
        actorRole: user.role,
        action: isApproved ? "PAYMENT_APPROVED" : "PAYMENT_REJECTED",
        targetCollection: "paymentReceipts",
        targetId: receipt.receiptId,
        details: {
          orderId: receipt.orderId,
          customerId: receipt.customerId,
          amountTransferred: receipt.amountTransferred,
          reason: parsed.data.reason || null,
        },
        createdAt: FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("notifications").doc(), {
        recipientId: receipt.customerId,
        recipientRole: "customer",
        type: isApproved ? "PAYMENT_APPROVED" : "PAYMENT_REJECTED",
        title: isApproved ? "Payment Approved" : "Payment Receipt Rejected",
        message: isApproved
          ? `Your payment for order ${receipt.orderNumber || receipt.orderId} has been verified.`
          : `Your receipt for order ${receipt.orderNumber || receipt.orderId} was rejected: ${parsed.data.reason}. Please upload a new receipt.`,
        link: "/account/receipts",
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      if (isApproved) {
        tx.set(db.collection("activityEvents").doc(), {
          uid: receipt.customerId,
          customerName: receipt.customerName || "Customer",
          eventType: "PAYMENT_APPROVED",
          category: "PAYMENT",
          description: `Payment approved for order ${receipt.orderNumber || receipt.orderId}`,
          productId: null,
          orderId: receipt.orderId,
          metadata: { amount: receipt.amountTransferred },
          createdAt: FieldValue.serverTimestamp(),
        });
      }
    });

    return NextResponse.json({
      ok: true,
      decision: parsed.data.decision,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment review failed" },
      { status: 400 }
    );
  }
}
