import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";

const updateUserStatusSchema = z.object({
  uid: z.string().min(1),
  status: z.enum(["active", "suspended"]),
});

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db.collection("users").limit(100).get();
    return NextResponse.json({ users: snap.docs.map((d) => d.data()) });
  } catch {
    return NextResponse.json({ users: [] });
  }
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateUserStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { db } = getAdminServices();
  await db.collection("users").doc(parsed.data.uid).update({
    status: parsed.data.status,
    updatedAt: FieldValue.serverTimestamp(),
  });

  await db.collection("auditLogs").add({
    actorId: user.uid,
    actorRole: user.role,
    action: "USER_STATUS_UPDATED",
    targetCollection: "users",
    targetId: parsed.data.uid,
    details: { status: parsed.data.status },
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}
