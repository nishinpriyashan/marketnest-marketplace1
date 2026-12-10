import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";

const reviewAppSchema = z.object({
  applicationId: z.string().min(1),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().trim().max(300).optional(),
});

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db.collection("sellerApplications").limit(100).get();
    return NextResponse.json({
      applications: snap.docs.map((d) => d.data()),
    });
  } catch {
    return NextResponse.json({ applications: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = reviewAppSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request" },
      { status: 400 }
    );
  }

  const { auth, db } = getAdminServices();
  const appRef = db
    .collection("sellerApplications")
    .doc(parsed.data.applicationId);

  try {
    const applicantUid = await db.runTransaction(async (tx) => {
      const snap = await tx.get(appRef);
      if (!snap.exists) throw new Error("Application not found");
      const app = snap.data()!;
      if (app.status !== "pending") {
        throw new Error(`Application is already ${app.status}`);
      }

      const isApproved = parsed.data.decision === "approved";
      tx.update(appRef, {
        status: parsed.data.decision,
        reviewedBy: user.uid,
        reviewReason: parsed.data.reason || null,
        reviewedAt: FieldValue.serverTimestamp(),
      });

      if (isApproved) {
        const storeId = `store-${app.uid}`;
        const slug = String(app.businessName || "store")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");

        tx.update(db.collection("users").doc(app.uid), {
          role: "seller",
          updatedAt: FieldValue.serverTimestamp(),
        });
        tx.set(db.collection("sellers").doc(app.uid), {
          sellerId: app.uid,
          storeId,
          status: "active",
          commissionRate: 0.08,
          totalSales: 0,
          totalOrders: 0,
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.set(db.collection("stores").doc(storeId), {
          storeId,
          sellerId: app.uid,
          name: app.businessName,
          slug,
          description: app.storeDescription || "",
          city: app.city || "",
          logoUrl: null,
          bannerUrl: null,
          isVerified: true,
          isPublic: true,
          ratingAvg: 5.0,
          ratingCount: 0,
          productCount: 0,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(db.collection("auditLogs").doc(), {
        actorId: user.uid,
        actorRole: user.role,
        action: isApproved ? "SELLER_APPROVED" : "SELLER_REJECTED",
        targetCollection: "sellerApplications",
        targetId: app.applicationId,
        details: { applicantUid: app.uid, reason: parsed.data.reason || null },
        createdAt: FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("notifications").doc(), {
        recipientId: app.uid,
        recipientRole: isApproved ? "seller" : "customer",
        type: isApproved ? "SELLER_APPROVED" : "SELLER_REJECTED",
        title: isApproved
          ? "Seller Application Approved"
          : "Seller Application Update",
        message: isApproved
          ? `Congratulations! ${app.businessName} is now live on MarketNest.`
          : `Your seller application was not approved: ${parsed.data.reason || "See details."}`,
        link: isApproved ? "/seller" : "/seller/register",
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      return isApproved ? (app.uid as string) : null;
    });

    if (applicantUid) {
      await auth.setCustomUserClaims(applicantUid, { role: "seller" });
    }

    return NextResponse.json({ ok: true, decision: parsed.data.decision });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Review failed" },
      { status: 400 }
    );
  }
}
