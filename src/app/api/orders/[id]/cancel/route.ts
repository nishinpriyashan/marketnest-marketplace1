import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import type { OrderStatus } from "@/constants/marketplace";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canCustomerCancelOrder } from "@/lib/utilities/order-lifecycle";

const cancelSchema = z.object({
  reason: z.string().trim().min(4, "Please provide a cancellation reason").max(250),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = cancelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid cancellation reason" },
      { status: 400 }
    );
  }

  const { id } = await params;
  const { db } = getAdminServices();
  const orderRef = db.collection("orders").doc(id);

  try {
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists) {
        throw new Error("Order not found");
      }
      const order = snap.data()!;
      if (order.customerId !== user.uid && user.role !== "admin") {
        throw new Error("Forbidden");
      }

      const check = canCustomerCancelOrder(order.status as OrderStatus);
      if (!check.allowed) {
        throw new Error(check.reason);
      }

      tx.update(orderRef, {
        status: "CANCELLED",
        statusHistory: FieldValue.arrayUnion({
          status: "CANCELLED",
          changedBy: user.uid,
          role: user.role,
          note: `Cancelled: ${parsed.data.reason}`,
          timestamp: new Date().toISOString(),
        }),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("notifications").doc(), {
        recipientId: order.sellerId,
        recipientRole: "seller",
        type: "ORDER_CANCELLED",
        title: "Order Cancelled",
        message: `Order ${order.orderNumber} was cancelled (${parsed.data.reason}).`,
        link: "/seller/orders",
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ ok: true, status: "CANCELLED" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to cancel order" },
      { status: 400 }
    );
  }
}
