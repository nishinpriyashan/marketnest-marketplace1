import { NextResponse } from "next/server";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("orders")
      .where("customerId", "==", user.uid)
      .limit(50)
      .get();
    const orders = snap.docs.map((d) => d.data());
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}
