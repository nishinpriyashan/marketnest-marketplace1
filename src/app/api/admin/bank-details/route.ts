import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { brandConfig } from "@/config/brand";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";
import { bankDetailsSchema } from "@/lib/validations/payment";

const DEFAULT_BANK_DETAILS = {
  bankName: "Bank of Ceylon",
  accountHolderName: `${brandConfig.name} Marketplace (Pvt) Ltd`,
  accountNumber: "0000-0000-0000",
  branch: "Colombo Main Branch",
  instructions:
    "Include your Order Number or Checkout Reference in the bank transfer remarks and upload the receipt.",
};

export async function GET() {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db.collection("platformSettings").doc("bankDetails").get();
    return NextResponse.json({
      bankDetails: snap.exists ? snap.data() : DEFAULT_BANK_DETAILS,
    });
  } catch {
    return NextResponse.json({ bankDetails: DEFAULT_BANK_DETAILS });
  }
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = bankDetailsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid bank details" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  await db
    .collection("platformSettings")
    .doc("bankDetails")
    .set(
      {
        ...parsed.data,
        updatedBy: user.uid,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

  await db.collection("auditLogs").add({
    actorId: user.uid,
    actorRole: user.role,
    action: "BANK_DETAILS_UPDATED",
    targetCollection: "platformSettings",
    targetId: "bankDetails",
    details: { bankName: parsed.data.bankName, branch: parsed.data.branch },
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true, bankDetails: parsed.data });
}
