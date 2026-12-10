import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessSellerDashboard } from "@/lib/permissions/rbac";
import { calculateEffectivePrice } from "@/lib/utilities/currency";
import { sellerProductSchema } from "@/lib/validations/seller";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { db } = getAdminServices();
  const docRef = db.collection("products").doc(id);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  if (snap.data()?.sellerId !== user.uid && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = sellerProductSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update data" },
      { status: 400 }
    );
  }

  const existing = snap.data()!;
  const price = parsed.data.price ?? (existing.price as number);
  const discountType =
    parsed.data.discountType ??
    (existing.discountType as "none" | "percentage" | "fixed");
  const discountValue =
    parsed.data.discountValue ?? (existing.discountValue as number);
  const effectivePrice = calculateEffectivePrice(
    price,
    discountType,
    discountValue
  );

  await docRef.update({
    ...parsed.data,
    effectivePrice,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true, effectivePrice });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { db } = getAdminServices();
  const docRef = db.collection("products").doc(id);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  if (snap.data()?.sellerId !== user.uid && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await docRef.update({
    status: "archived",
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}
