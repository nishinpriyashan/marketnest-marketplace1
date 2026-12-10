import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { sellerApplicationSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const user = await getServerSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before submitting a seller application." },
        { status: 401 }
      );
    }

    if (user.role === "seller") {
      return NextResponse.json(
        { error: "Your account is already an approved seller." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = sellerApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid application data" },
        { status: 400 }
      );
    }

    const { db } = getAdminServices();
    const existingPending = await db
      .collection("sellerApplications")
      .where("uid", "==", user.uid)
      .where("status", "==", "pending")
      .limit(1)
      .get();

    if (!existingPending.empty) {
      return NextResponse.json(
        { error: "You already have a pending seller application under review." },
        { status: 409 }
      );
    }

    const docRef = db.collection("sellerApplications").doc();
    await docRef.set({
      applicationId: docRef.id,
      uid: user.uid,
      ...parsed.data,
      documentUrls: [],
      status: "pending",
      reviewedBy: null,
      reviewReason: null,
      reviewedAt: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    await db.collection("auditLogs").add({
      actorId: user.uid,
      actorRole: user.role,
      action: "SELLER_APPLICATION_SUBMITTED",
      targetCollection: "sellerApplications",
      targetId: docRef.id,
      details: { businessName: parsed.data.businessName, city: parsed.data.city },
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      { applicationId: docRef.id, status: "pending" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Seller application error:", err);
    return NextResponse.json(
      { error: "Unable to submit seller application right now." },
      { status: 500 }
    );
  }
}
