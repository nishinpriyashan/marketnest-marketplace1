import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { reviewSchema } from "@/lib/validations/promotions";

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const orderSnap = await db.collection("orders").doc(parsed.data.orderId).get();
  if (!orderSnap.exists) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  const order = orderSnap.data()!;
  if (order.customerId !== user.uid || order.status !== "DELIVERED") {
    return NextResponse.json(
      { error: "Only verified delivered purchases can be reviewed." },
      { status: 403 }
    );
  }

  const reviewRef = db.collection("reviews").doc();
  await reviewRef.set({
    reviewId: reviewRef.id,
    productId: parsed.data.productId,
    sellerId: order.sellerId,
    customerId: user.uid,
    customerName: user.displayName,
    orderId: parsed.data.orderId,
    rating: parsed.data.rating,
    title: parsed.data.title,
    comment: parsed.data.comment,
    images: [],
    isVerifiedPurchase: true,
    status: "published",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await db.collection("activityEvents").add({
    uid: user.uid,
    customerName: user.displayName,
    eventType: "REVIEW_SUBMITTED",
    category: "REVIEW",
    description: `${user.displayName} reviewed product ${parsed.data.productId}`,
    productId: parsed.data.productId,
    orderId: parsed.data.orderId,
    metadata: { rating: parsed.data.rating },
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ reviewId: reviewRef.id }, { status: 201 });
}
