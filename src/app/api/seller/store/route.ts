import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessSellerDashboard } from "@/lib/permissions/rbac";
import { storeUpdateSchema } from "@/lib/validations/seller";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("stores")
      .where("sellerId", "==", user.uid)
      .limit(1)
      .get();
    return NextResponse.json({
      store: snap.empty ? null : snap.docs[0]!.data(),
    });
  } catch {
    return NextResponse.json({ store: null });
  }
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = storeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid store update" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const snap = await db
    .collection("stores")
    .where("sellerId", "==", user.uid)
    .limit(1)
    .get();

  if (snap.empty) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  await snap.docs[0]!.ref.update({
    name: parsed.data.name,
    description: parsed.data.description,
    city: parsed.data.city,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}
