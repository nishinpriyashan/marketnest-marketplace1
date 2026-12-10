import { NextResponse } from "next/server";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { db } = getAdminServices();
  const orderSnap = await db.collection("orders").doc(id).get();

  if (!orderSnap.exists) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = orderSnap.data()!;
  const isAuthorized =
    user.role === "admin" ||
    order.customerId === user.uid ||
    order.sellerId === user.uid;

  if (!isAuthorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const itemsSnap = await db
    .collection("orderItems")
    .where("orderId", "==", id)
    .get();

  return NextResponse.json({
    order,
    items: itemsSnap.docs.map((d) => d.data()),
  });
}
