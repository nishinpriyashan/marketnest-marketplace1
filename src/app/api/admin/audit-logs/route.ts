import { NextResponse } from "next/server";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db.collection("auditLogs").limit(100).get();
    return NextResponse.json({ logs: snap.docs.map((d) => d.data()) });
  } catch {
    return NextResponse.json({ logs: [] });
  }
}
