import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessSellerDashboard } from "@/lib/permissions/rbac";
import { computeNextStock } from "@/lib/utilities/seller-guards";
import { stockAdjustmentSchema } from "@/lib/validations/seller";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("products")
      .where("sellerId", "==", user.uid)
      .limit(100)
      .get();
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        productId: d.id,
        title: data.title,
        sku: data.sku,
        stock: data.stock ?? 0,
        status: data.status,
      };
    });
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = stockAdjustmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid adjustment" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const productRef = db.collection("products").doc(parsed.data.productId);
  const invRef = db.collection("inventory").doc(parsed.data.productId);

  try {
    const nextStock = await db.runTransaction(async (tx) => {
      const prodSnap = await tx.get(productRef);
      if (!prodSnap.exists) {
        throw new Error("Product not found");
      }
      const prodData = prodSnap.data()!;
      if (prodData.sellerId !== user.uid && user.role !== "admin") {
        throw new Error("Forbidden");
      }

      const currentStock = Number(prodData.stock ?? 0);
      const updatedStock = computeNextStock(currentStock, parsed.data.delta);

      tx.update(productRef, {
        stock: updatedStock,
        updatedAt: FieldValue.serverTimestamp(),
      });
      tx.set(
        invRef,
        {
          inventoryId: parsed.data.productId,
          productId: parsed.data.productId,
          sellerId: prodData.sellerId,
          sku: prodData.sku,
          quantity: updatedStock,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      tx.set(db.collection("inventoryMovements").doc(), {
        inventoryId: parsed.data.productId,
        productId: parsed.data.productId,
        sellerId: prodData.sellerId,
        type: parsed.data.type,
        delta: parsed.data.delta,
        balanceAfter: updatedStock,
        referenceOrderId: null,
        actorId: user.uid,
        note: parsed.data.note,
        createdAt: FieldValue.serverTimestamp(),
      });

      return updatedStock;
    });

    return NextResponse.json({ ok: true, stock: nextStock });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Adjustment failed" },
      { status: 400 }
    );
  }
}
