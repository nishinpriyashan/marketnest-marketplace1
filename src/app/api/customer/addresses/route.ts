import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { addressSchema } from "@/lib/validations/customer";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("addresses")
      .where("uid", "==", user.uid)
      .get();
    const addresses = snap.docs.map((d) => d.data());
    return NextResponse.json({ addresses });
  } catch {
    return NextResponse.json({ addresses: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid address" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const docRef = db.collection("addresses").doc();
  const record = {
    addressId: docRef.id,
    uid: user.uid,
    ...parsed.data,
    isDefault: Boolean(parsed.data.isDefault),
    createdAt: FieldValue.serverTimestamp(),
  };
  await docRef.set(record);
  return NextResponse.json({ address: record }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const addressId = searchParams.get("id");
  if (!addressId) {
    return NextResponse.json({ error: "Missing address id" }, { status: 400 });
  }
  const { db } = getAdminServices();
  const docRef = db.collection("addresses").doc(addressId);
  const snap = await docRef.get();
  if (!snap.exists || snap.data()?.uid !== user.uid) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }
  await docRef.delete();
  return NextResponse.json({ ok: true });
}
