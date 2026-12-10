import type { ProductDetail } from "@/types/marketplace";

export interface AuthoritativeCartLine {
  productId: string;
  variantId: string | null;
  variantLabel: string | null;
  sellerId: string;
  storeId: string;
  storeName: string;
  title: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface SellerOrderGroup {
  sellerId: string;
  storeId: string;
  storeName: string;
  items: AuthoritativeCartLine[];
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  itemCount: number;
}

export interface CheckoutCalculationResult {
  groups: SellerOrderGroup[];
  grandSubtotal: number;
  grandDiscount: number;
  grandDeliveryFee: number;
  grandTotal: number;
}

const FLAT_DELIVERY_FEE_LKR = 450;
const FREE_DELIVERY_THRESHOLD_LKR = 25000;

/**
 * Pure server-side calculator that computes authoritative LKR prices,
 * validates stock, and splits multi-vendor carts into seller-specific order groups.
 */
export function calculateMultiVendorCheckout(
  requestedItems: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
  }>,
  catalogMap: Map<string, ProductDetail>,
  couponCode?: string | null
): CheckoutCalculationResult {
  const bySeller = new Map<string, SellerOrderGroup>();

  for (const req of requestedItems) {
    const product = catalogMap.get(req.productId);
    if (!product || product.status !== "active") {
      throw new Error(`Product ${req.productId} is unavailable.`);
    }

    let unitPrice = product.effectivePrice;
    let originalPrice = product.price;
    let availableStock = product.stock;
    let sku = product.sku;
    let variantLabel: string | null = null;
    const variantId = req.variantId || null;

    if (variantId) {
      const variant = product.variants.find((v) => v.variantId === variantId);
      if (!variant) {
        throw new Error(`Selected option for ${product.title} is unavailable.`);
      }
      unitPrice = variant.effectivePrice;
      originalPrice = variant.price;
      availableStock = variant.stock;
      sku = variant.sku;
      variantLabel = Object.values(variant.attributes).join(" / ");
    }

    if (req.quantity < 1 || req.quantity > availableStock) {
      throw new Error(
        `Insufficient stock for ${product.title} (available: ${availableStock}).`
      );
    }

    const lineTotal = Math.round(unitPrice * req.quantity * 100) / 100;
    const line: AuthoritativeCartLine = {
      productId: product.productId,
      variantId,
      variantLabel,
      sellerId: product.sellerId,
      storeId: product.storeId,
      storeName: product.storeName,
      title: product.title,
      sku,
      imageUrl: product.images[0] || null,
      unitPrice,
      originalPrice,
      quantity: req.quantity,
      lineTotal,
    };

    const existing = bySeller.get(product.sellerId);
    if (!existing) {
      bySeller.set(product.sellerId, {
        sellerId: product.sellerId,
        storeId: product.storeId,
        storeName: product.storeName,
        items: [line],
        subtotal: lineTotal,
        discountTotal: 0,
        deliveryFee: 0,
        totalAmount: 0,
        itemCount: req.quantity,
      });
    } else {
      existing.items.push(line);
      existing.subtotal = Math.round((existing.subtotal + lineTotal) * 100) / 100;
      existing.itemCount += req.quantity;
    }
  }

  const normalizedCoupon = couponCode?.trim().toUpperCase();
  let grandSubtotal = 0;
  let grandDiscount = 0;
  let grandDeliveryFee = 0;
  let grandTotal = 0;

  const groups: SellerOrderGroup[] = [];
  for (const group of bySeller.values()) {
    // Example validated server coupon: WELCOME5 (5% off)
    let discountTotal = 0;
    if (normalizedCoupon === "WELCOME5") {
      discountTotal = Math.round(group.subtotal * 0.05 * 100) / 100;
    }
    const afterDiscount = Math.max(0, group.subtotal - discountTotal);
    const deliveryFee =
      afterDiscount >= FREE_DELIVERY_THRESHOLD_LKR ? 0 : FLAT_DELIVERY_FEE_LKR;
    const totalAmount = Math.round((afterDiscount + deliveryFee) * 100) / 100;

    groups.push({
      ...group,
      discountTotal,
      deliveryFee,
      totalAmount,
    });

    grandSubtotal += group.subtotal;
    grandDiscount += discountTotal;
    grandDeliveryFee += deliveryFee;
    grandTotal += totalAmount;
  }

  return {
    groups,
    grandSubtotal: Math.round(grandSubtotal * 100) / 100,
    grandDiscount: Math.round(grandDiscount * 100) / 100,
    grandDeliveryFee: Math.round(grandDeliveryFee * 100) / 100,
    grandTotal: Math.round(grandTotal * 100) / 100,
  };
}
