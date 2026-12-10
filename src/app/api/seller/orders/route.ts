import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import type { OrderStatus, PaymentStatus } from "@/constants/marketplace";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessSellerDashboard } from "@/lib/permissions/rbac";
import { canSellerTransitionOrder } from "@/lib/utilities/seller-guards";
import { sellerOrderUpdateSchema } from "@/lib/validations/seller";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("orders")
      .where("sellerId", "==", user.uid)
      .limit(100)
      .get();
    return NextResponse.json({ orders: snap.docs.map((d) => d.data()) });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = sellerOrderUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid status update" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const orderRef = db.collection("orders").doc(parsed.data.orderId);
  const snap = await orderRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = snap.data()!;
  if (order.sellerId !== user.uid && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const check = canSellerTransitionOrder(
    order.status as OrderStatus,
    order.paymentStatus as PaymentStatus,
    parsed.data.nextStatus
  );
  if (!check.allowed) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  await orderRef.update({
    status: parsed.data.nextStatus,
    statusHistory: FieldValue.arrayUnion({
      status: parsed.data.nextStatus,
      changedBy: user.uid,
      role: user.role,
      note: parsed.data.note || `Updated to ${parsed.data.nextStatus}`,
      timestamp: new Date().toISOString(),
    }),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true, status: parsed.data.nextStatus });
}
