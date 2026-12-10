import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { brandConfig } from "@/config/brand";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { getAdminServices } from "@/lib/firebase/admin";
import { getServerSessionUser } from "@/lib/firebase/session-server";
import { calculateMultiVendorCheckout } from "@/lib/utilities/checkout-calculator";
import { checkoutSchema } from "@/lib/validations/customer";
import type { ProductDetail } from "@/types/marketplace";

function generateOrderNumber(): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${brandConfig.orderPrefix}-2026-${rand}`;
}

export async function POST(request: Request) {
  try {
    const user = await getServerSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout data" },
        { status: 400 }
      );
    }

    const { db } = getAdminServices();
    const catalogMap = new Map<string, ProductDetail>();

    // Load authoritative product records from Firestore, with dev seed fallback
    const productIds = Array.from(
      new Set(parsed.data.items.map((i) => i.productId))
    );
    for (const pid of productIds) {
      try {
        const docSnap = await db.collection("products").doc(pid).get();
        if (docSnap.exists) {
          catalogMap.set(pid, docSnap.data() as ProductDetail);
          continue;
        }
      } catch {
        // Fallback to seed in unconfigured local dev
      }
      const seed = DEV_SEED_PRODUCTS.find((p) => p.productId === pid);
      if (seed) {
        catalogMap.set(pid, seed);
      }
    }

    const calc = calculateMultiVendorCheckout(
      parsed.data.items,
      catalogMap,
      parsed.data.couponCode
    );

    const checkoutGroupId = `CHK-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;

    const createdOrders: Array<{
      orderId: string;
      orderNumber: string;
      storeName: string;
      totalAmount: number;
    }> = [];

    const batch = db.batch();
    const orderIds: string[] = [];

    for (const group of calc.groups) {
      const orderRef = db.collection("orders").doc();
      const orderNumber = generateOrderNumber();
      orderIds.push(orderRef.id);

      batch.set(orderRef, {
        orderId: orderRef.id,
        orderNumber,
        checkoutGroupId,
        customerId: user.uid,
        customerEmail: parsed.data.email,
        sellerId: group.sellerId,
        storeId: group.storeId,
        storeName: group.storeName,
        status: "PENDING_PAYMENT",
        paymentStatus: "NOT_SUBMITTED",
        paymentMethod: parsed.data.paymentMethod,
        subtotal: group.subtotal,
        discountTotal: group.discountTotal,
        deliveryFee: group.deliveryFee,
        totalAmount: group.totalAmount,
        currency: brandConfig.defaultCurrency,
        shippingAddress: parsed.data.shippingAddress,
        deliveryInstructions: parsed.data.deliveryInstructions || null,
        itemCount: group.itemCount,
        statusHistory: [
          {
            status: "PENDING_PAYMENT",
            changedBy: user.uid,
            role: user.role,
            note: "Order created; awaiting bank transfer receipt",
            timestamp: new Date().toISOString(),
          },
        ],
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      for (const line of group.items) {
        const itemRef = db.collection("orderItems").doc();
        batch.set(itemRef, {
          orderItemId: itemRef.id,
          orderId: orderRef.id,
          customerId: user.uid,
          sellerId: group.sellerId,
          productId: line.productId,
          variantId: line.variantId,
          variantLabel: line.variantLabel,
          title: line.title,
          sku: line.sku,
          imageUrl: line.imageUrl,
          unitPrice: line.unitPrice,
          quantity: line.quantity,
          lineTotal: line.lineTotal,
        });
      }

      createdOrders.push({
        orderId: orderRef.id,
        orderNumber,
        storeName: group.storeName,
        totalAmount: group.totalAmount,
      });
    }

    const paymentRef = db.collection("payments").doc();
    batch.set(paymentRef, {
      paymentId: paymentRef.id,
      checkoutGroupId,
      orderIds,
      customerId: user.uid,
      method: parsed.data.paymentMethod,
      expectedAmount: calc.grandTotal,
      currency: brandConfig.defaultCurrency,
      status: "NOT_SUBMITTED",
      latestReceiptId: null,
      verifiedBy: null,
      verifiedAt: null,
      rejectionReason: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const activityRef = db.collection("activityEvents").doc();
    batch.set(activityRef, {
      uid: user.uid,
      customerName: user.displayName,
      eventType: "ORDER_CREATED",
      category: "ORDER",
      description: `${user.displayName} placed ${createdOrders.length} order(s) (${checkoutGroupId})`,
      productId: null,
      orderId: orderIds[0] || null,
      metadata: {
        checkoutGroupId,
        grandTotal: calc.grandTotal,
        currency: brandConfig.defaultCurrency,
      },
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();

    // Fetch bank instructions if configured
    let bankDetails = {
      bankName: "Bank of Ceylon (Configure in Admin Settings)",
      accountHolderName: `${brandConfig.name} Marketplace`,
      accountNumber: "0000-0000-0000",
      branch: "Colombo Main Branch",
      instructions: `Use ${checkoutGroupId} as your transfer reference and upload the receipt under My Orders.`,
    };

    try {
      const bankSnap = await db
        .collection("platformSettings")
        .doc("bankDetails")
        .get();
      if (bankSnap.exists) {
        bankDetails = { ...bankDetails, ...(bankSnap.data() as typeof bankDetails) };
      }
    } catch {
      // Use default instructions
    }

    return NextResponse.json(
      {
        checkoutGroupId,
        paymentId: paymentRef.id,
        orders: createdOrders,
        grandTotal: calc.grandTotal,
        currency: brandConfig.defaultCurrency,
        bankDetails,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to process checkout right now.",
      },
      { status: 400 }
    );
  }
}
