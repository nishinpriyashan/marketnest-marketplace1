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
      .collection("notifications")
      .where("recipientId", "==", user.uid)
      .limit(50)
      .get();
    return NextResponse.json({
      notifications: snap.docs.map((d) => ({
        ...d.data(),
        notificationId: d.id,
      })),
    });
  } catch {
    return NextResponse.json({ notifications: [] });
  }
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { notificationId?: string };
  if (!body.notificationId) {
    return NextResponse.json({ error: "Missing notificationId" }, { status: 400 });
  }
  const { db } = getAdminServices();
  const ref = db.collection("notifications").doc(body.notificationId);
  const snap = await ref.get();
  if (!snap.exists || snap.data()?.recipientId !== user.uid) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await ref.update({ isRead: true });
  return NextResponse.json({ ok: true });
}
