import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { canAccessAdminDashboard } from "@/lib/permissions/rbac";
import { calculateEffectivePrice } from "@/lib/utilities/currency";
import { buildProductSlugAndKeywords } from "@/lib/utilities/seller-guards";
import { sellerProductSchema } from "@/lib/validations/seller";

const adminCreateProductSchema = sellerProductSchema.extend({
  storeName: z.string().trim().min(2).max(100).optional(),
  isFeatured: z.boolean().optional(),
  isFlashDeal: z.boolean().optional(),
});

const adminPatchProductSchema = z.object({
  productId: z.string().min(1),
  status: z.enum(["draft", "pending_review", "active", "archived", "rejected"]).optional(),
  isFeatured: z.boolean().optional(),
  isFlashDeal: z.boolean().optional(),
  stock: z.number().int().min(0).optional(),
  price: z.number().positive().optional(),
});

export async function GET() {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { db } = getAdminServices();
    const snap = await db.collection("products").limit(200).get();
    const products = snap.empty
      ? DEV_SEED_PRODUCTS
      : snap.docs.map((d) => d.data());
    return NextResponse.json({ products, seeded: snap.empty });
  } catch {
    return NextResponse.json({ products: DEV_SEED_PRODUCTS, seeded: true });
  }
}

export async function POST(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = adminCreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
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
    storeId: "store-marketnest-official",
    storeName: parsed.data.storeName || "MarketNest Official",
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
    ratingAvg: 5.0,
    reviewCount: 0,
    soldCount: 0,
    isFlashDeal: Boolean(parsed.data.isFlashDeal),
    isFeatured: Boolean(parsed.data.isFeatured),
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
  batch.set(db.collection("auditLogs").doc(), {
    actorId: user.uid,
    actorRole: user.role,
    action: "ADMIN_PRODUCT_CREATED",
    targetCollection: "products",
    targetId: docRef.id,
    details: { title: parsed.data.title, price: parsed.data.price },
    createdAt: FieldValue.serverTimestamp(),
  });
  await batch.commit();

  return NextResponse.json({ product: productDoc }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = adminPatchProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const { db } = getAdminServices();
  const docRef = db.collection("products").doc(parsed.data.productId);
  const snap = await docRef.get();

  const updates: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.isFeatured !== undefined) updates.isFeatured = parsed.data.isFeatured;
  if (parsed.data.isFlashDeal !== undefined) updates.isFlashDeal = parsed.data.isFlashDeal;
  if (parsed.data.stock !== undefined) updates.stock = parsed.data.stock;
  if (parsed.data.price !== undefined) {
    updates.price = parsed.data.price;
    updates.effectivePrice = parsed.data.price;
  }

  if (snap.exists) {
    await docRef.update(updates);
  } else {
    // If modifying a dev-seed item for the first time, persist it into Firestore
    const seed = DEV_SEED_PRODUCTS.find(
      (p) => p.productId === parsed.data.productId
    );
    if (!seed) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    await docRef.set({
      ...seed,
      ...updates,
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  await db.collection("auditLogs").add({
    actorId: user.uid,
    actorRole: user.role,
    action: "ADMIN_PRODUCT_UPDATED",
    targetCollection: "products",
    targetId: parsed.data.productId,
    details: updates,
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getServerSessionUser();
  if (!user || !canAccessAdminDashboard(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("id");
  if (!productId) {
    return NextResponse.json({ error: "Missing product id" }, { status: 400 });
  }

  const { db } = getAdminServices();
  await db.collection("products").doc(productId).set(
    {
      status: "archived",
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await db.collection("auditLogs").add({
    actorId: user.uid,
    actorRole: user.role,
    action: "ADMIN_PRODUCT_ARCHIVED",
    targetCollection: "products",
    targetId: productId,
    details: {},
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}
