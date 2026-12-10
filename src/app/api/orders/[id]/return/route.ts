import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import type { OrderStatus } from "@/constants/marketplace";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canCustomerRequestReturn } from "@/lib/utilities/order-lifecycle";

const returnSchema = z.object({
  reason: z.string().trim().min(5, "Please describe the return reason").max(300),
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
  const parsed = returnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid return reason" },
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

      const check = canCustomerRequestReturn(order.status as OrderStatus);
      if (!check.allowed) {
        throw new Error(check.reason);
      }

      tx.update(orderRef, {
        status: "RETURN_REQUESTED",
        statusHistory: FieldValue.arrayUnion({
          status: "RETURN_REQUESTED",
          changedBy: user.uid,
          role: user.role,
          note: `Return requested: ${parsed.data.reason}`,
          timestamp: new Date().toISOString(),
        }),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ ok: true, status: "RETURN_REQUESTED" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to request return" },
      { status: 400 }
    );
  }
}
