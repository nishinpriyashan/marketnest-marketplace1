import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import type { PaymentStatus } from "@/constants/marketplace";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canSubmitReceipt } from "@/lib/utilities/payment-guards";
import { receiptUploadSchema } from "@/lib/validations/payment";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { db } = getAdminServices();
    const q =
      user.role === "admin"
        ? db.collection("paymentReceipts").limit(100)
        : db
            .collection("paymentReceipts")
            .where("customerId", "==", user.uid)
            .limit(50);

    const snap = await q.get();
    return NextResponse.json({
      receipts: snap.docs.map((d) => d.data()),
    });
  } catch {
    return NextResponse.json({ receipts: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = receiptUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid receipt payload" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const orderRef = db.collection("orders").doc(parsed.data.orderId);

  try {
    const receiptId = await db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        throw new Error("Order not found");
      }

      const order = orderSnap.data()!;
      if (order.customerId !== user.uid) {
        throw new Error("You do not have permission to upload a receipt for this order.");
      }

      const check = canSubmitReceipt(order.paymentStatus as PaymentStatus);
      if (!check.allowed) {
        throw new Error(check.reason || "Cannot submit receipt");
      }

      const receiptRef = db.collection("paymentReceipts").doc();
      tx.set(receiptRef, {
        receiptId: receiptRef.id,
        paymentId: order.checkoutGroupId,
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        checkoutGroupId: order.checkoutGroupId,
        customerId: user.uid,
        customerName: user.displayName,
        referenceNumber: parsed.data.referenceNumber,
        amountTransferred: parsed.data.amountTransferred,
        expectedAmount: order.totalAmount,
        transferDate: parsed.data.transferDate,
        bankName: parsed.data.bankName || null,
        storagePath: parsed.data.storagePath,
        mimeType: parsed.data.mimeType,
        fileSize: parsed.data.fileSize,
        status: "PENDING_VERIFICATION",
        reviewedBy: null,
        reviewReason: null,
        reviewedAt: null,
        createdAt: FieldValue.serverTimestamp(),
      });

      // Receipt is evidence only — never mark order as paid here!
      tx.update(orderRef, {
        paymentStatus: "PENDING_VERIFICATION",
        status: "PAYMENT_REVIEW",
        statusHistory: FieldValue.arrayUnion({
          status: "PAYMENT_REVIEW",
          changedBy: user.uid,
          role: user.role,
          note: `Receipt uploaded (Ref: ${parsed.data.referenceNumber}); awaiting admin review`,
          timestamp: new Date().toISOString(),
        }),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("activityEvents").doc(), {
        uid: user.uid,
        customerName: user.displayName,
        eventType: "RECEIPT_UPLOADED",
        category: "PAYMENT",
        description: `${user.displayName} uploaded payment receipt for ${order.orderNumber}`,
        productId: null,
        orderId: order.orderId,
        metadata: {
          receiptId: receiptRef.id,
          amountTransferred: parsed.data.amountTransferred,
        },
        createdAt: FieldValue.serverTimestamp(),
      });

      return receiptRef.id;
    });

    return NextResponse.json(
      { receiptId, status: "PENDING_VERIFICATION" },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit receipt" },
      { status: 400 }
    );
  }
}
