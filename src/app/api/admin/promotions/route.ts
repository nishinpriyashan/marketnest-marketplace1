import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";
import { promotionSchema } from "@/lib/validations/promotions";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db.collection("promotions").limit(50).get();
    return NextResponse.json({ promotions: snap.docs.map((d) => d.data()) });
  } catch {
    return NextResponse.json({ promotions: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = promotionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid promotion" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const docRef = db.collection("promotions").doc();
  const promo = {
    promotionId: docRef.id,
    ...parsed.data,
    code: parsed.data.code ? parsed.data.code.toUpperCase() : null,
    usedCount: 0,
    isActive: true,
    sellerId: null,
    createdAt: FieldValue.serverTimestamp(),
  };
  await docRef.set(promo);
  return NextResponse.json({ promotion: promo }, { status: 201 });
}
