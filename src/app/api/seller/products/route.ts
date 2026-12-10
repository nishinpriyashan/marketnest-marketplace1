import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessSellerDashboard } from "@/lib/permissions/rbac";
import { calculateEffectivePrice } from "@/lib/utilities/currency";
import { buildProductSlugAndKeywords } from "@/lib/utilities/seller-guards";
import { sellerProductSchema } from "@/lib/validations/seller";

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { db } = getAdminServices();
    const snap = await db
      .collection("products")
      .where("sellerId", "==", user.uid)
      .limit(100)
      .get();
    return NextResponse.json({
      products: snap.docs.map((d) => d.data()),
    });
  } catch {
    return NextResponse.json({ products: [] });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessSellerDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = sellerProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const storeSnap = await db
    .collection("stores")
    .where("sellerId", "==", user.uid)
    .limit(1)
    .get();
  const storeData = storeSnap.empty ? null : storeSnap.docs[0]!.data();
  const storeId = (storeData?.storeId as string) || `store-${user.uid}`;
  const storeName = (storeData?.name as string) || `${user.displayName}'s Store`;

  const effectivePrice = calculateEffectivePrice(
    parsed.data.price,
    parsed.data.discountType,
    parsed.data.discountValue
  );
  const { slug, searchKeywords } = buildProductSlugAndKeywords(
    parsed.data.title,
    parsed.data.brand,
    parsed.data.categoryId
  );

  const docRef = db.collection("products").doc();
  const productDoc = {
    productId: docRef.id,
    sellerId: user.uid,
    storeId,
    storeName,
    categoryId: parsed.data.categoryId,
    categoryPath: [parsed.data.categoryId],
    title: parsed.data.title,
    slug,
    description: parsed.data.description,
    brand: parsed.data.brand || null,
    sku: parsed.data.sku,
    price: parsed.data.price,
    discountType: parsed.data.discountType,
    discountValue: parsed.data.discountValue,
    effectivePrice,
    stock: parsed.data.stock,
    hasVariants: false,
    images: [],
    specifications: {},
    searchKeywords,
    ratingAvg: 0,
    reviewCount: 0,
    soldCount: 0,
    isFlashDeal: false,
    isFeatured: false,
    status: parsed.data.status || "active",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const batch = db.batch();
  batch.set(docRef, productDoc);
  batch.set(db.collection("inventory").doc(docRef.id), {
    inventoryId: docRef.id,
    productId: docRef.id,
    variantId: null,
    sellerId: user.uid,
    sku: parsed.data.sku,
    quantity: parsed.data.stock,
    reservedQuantity: 0,
    lowStockThreshold: 5,
    updatedAt: FieldValue.serverTimestamp(),
  });
  batch.set(db.collection("inventoryMovements").doc(), {
    inventoryId: docRef.id,
    productId: docRef.id,
    sellerId: user.uid,
    type: "INITIAL",
    delta: parsed.data.stock,
    balanceAfter: parsed.data.stock,
    referenceOrderId: null,
    actorId: user.uid,
    note: "Initial product stock",
    createdAt: FieldValue.serverTimestamp(),
  });
  await batch.commit();

  return NextResponse.json({ product: productDoc }, { status: 201 });
}
