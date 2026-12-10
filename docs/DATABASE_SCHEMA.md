# MarketNest – Firestore Database Schema

All timestamps use Firestore `serverTimestamp()` (`Timestamp`). Unbounded arrays are avoided by using subcollections or dedicated top-level collections with indexed foreign keys.

---

## Collections Overview (23 Collections)

| Collection | Purpose | Primary Owner |
|---|---|---|
| `users` | Core auth profile, role, account status | System / User |
| `customers` | Customer-specific stats & preferences | Customer |
| `sellers` | Approved seller profile, commission rate, metrics | Seller |
| `sellerApplications` | Pending/reviewed seller onboarding requests | Applicant / Admin |
| `stores` | Public storefront metadata (logo, banner, slug, rating) | Seller |
| `categories` | Hierarchical marketplace categories | Admin |
| `products` | Product catalog items with denormalized store/category | Seller |
| `productVariants` | SKU-level variants (size, color, storage, price, stock) | Seller |
| `carts` | Persistent authenticated customer cart | Customer |
| `wishlists` | Customer saved products | Customer |
| `addresses` | Customer delivery addresses | Customer |
| `orders` | Seller-scoped orders (linked via `checkoutGroupId`) | Customer / Seller |
| `orderItems` | Line items per order (snapshot of price/title at purchase) | System |
| `payments` | Payment summary per order/checkout group | System / Admin |
| `paymentReceipts` | Uploaded bank-transfer receipt metadata & review decision | Customer / Admin |
| `inventory` | Current stock levels & low-stock thresholds per SKU | Seller |
| `inventoryMovements` | Immutable stock adjustment & reservation ledger | System |
| `reviews` | Verified-purchase product ratings & reviews | Customer |
| `notifications` | In-app & FCM notification records | Recipient |
| `activityEvents` | Privacy-safe customer/marketplace activity timeline | System / Admin |
| `promotions` | Coupons, flash deals, sitewide/store banners | Admin / Seller |
| `auditLogs` | Immutable security, payment, and admin action trail | System (Admin read) |
| `platformSettings` | Bank details, commissions, currency, feature flags | Admin |

---

## Detailed Collection Specifications

### 1. `users/{uid}`
- **Fields:** `uid` (string, req), `email` (string, req), `displayName` (string, req), `phone` (string|null), `photoURL` (string|null), `role` (`"customer" | "seller" | "admin"`, req), `status` (`"active" | "suspended" | "pending"`, req), `emailVerified` (boolean, req), `createdAt` (Timestamp, req), `updatedAt` (Timestamp, req), `lastLoginAt` (Timestamp|null).
- **Access:** User reads/updates safe profile fields (`displayName`, `phone`, `photoURL`) only; `role` and `status` are writable **only** by Admin SDK / Cloud Functions.
- **Indexes:** `(role, status, createdAt DESC)`.

### 2. `customers/{uid}`
- **Fields:** `uid` (string, req), `defaultAddressId` (string|null), `totalOrders` (number), `completedOrders` (number), `cancelledOrders` (number), `totalSpent` (number), `fcmTokens` (string[] capped or subcollection), `updatedAt` (Timestamp).
- **Access:** Owner read; system/admin read-write.

### 3. `sellerApplications/{applicationId}`
- **Fields:** `applicationId` (string, req), `uid` (string, req), `businessName` (string, req), `businessType` (`"individual" | "company"`, req), `nicOrBrNumber` (string, req), `phone` (string, req), `email` (string, req), `address` (string, req), `city` (string, req), `documentUrls` (string[]), `status` (`"pending" | "approved" | "rejected"`, req), `reviewedBy` (string|null), `reviewReason` (string|null), `reviewedAt` (Timestamp|null), `createdAt` (Timestamp, req).
- **Access:** Applicant creates & reads own; Admin reads & reviews via Cloud Function.
- **Indexes:** `(status, createdAt DESC)`.

### 4. `sellers/{sellerId}`
- **Fields:** `sellerId` (string = uid, req), `storeId` (string, req), `status` (`"active" | "suspended"`, req), `commissionRate` (number, default from `platformSettings`), `bankDetails` (map: `bankName`, `accountName`, `accountNumber`, `branch`), `totalSales` (number), `totalOrders` (number), `createdAt` (Timestamp, req).
- **Access:** Seller reads own; Admin reads/writes via server.

### 5. `stores/{storeId}`
- **Fields:** `storeId` (string, req), `sellerId` (string, req), `name` (string, req), `slug` (string, req, unique), `description` (string), `logoUrl` (string|null), `bannerUrl` (string|null), `city` (string), `isVerified` (boolean), `isPublic` (boolean, req), `ratingAvg` (number), `ratingCount` (number), `productCount` (number), `createdAt` (Timestamp, req), `updatedAt` (Timestamp, req).
- **Access:** Public read if `isPublic == true`; Seller updates own store branding; Admin full control.
- **Indexes:** `(isPublic, ratingAvg DESC)`, `(slug)`.

### 6. `categories/{categoryId}`
- **Fields:** `categoryId` (string, req), `name` (string, req), `slug` (string, req), `parentId` (string|null), `icon` (string), `imageUrl` (string|null), `sortOrder` (number, req), `isActive` (boolean, req), `productCount` (number), `createdAt` (Timestamp).
- **Access:** Public read; Admin write.
- **Indexes:** `(isActive, sortOrder ASC)`, `(parentId, sortOrder ASC)`.

### 7. `products/{productId}`
- **Fields:** `productId` (string, req), `sellerId` (string, req), `storeId` (string, req), `storeName` (string, denormalized), `categoryId` (string, req), `categoryPath` (string[], req), `title` (string, req), `slug` (string, req), `description` (string, req), `brand` (string|null), `sku` (string, req), `price` (number, req, LKR), `discountType` (`"none" | "percentage" | "fixed"`), `discountValue` (number), `effectivePrice` (number, req, server-computed), `stock` (number, req), `hasVariants` (boolean, req), `images` (string[], max 8), `specifications` (map<string,string>), `searchKeywords` (string[], server-generated), `ratingAvg` (number), `reviewCount` (number), `soldCount` (number), `isFlashDeal` (boolean), `isFeatured` (boolean), `status` (`"draft" | "pending_review" | "active" | "archived" | "rejected"`, req), `createdAt` (Timestamp, req), `updatedAt` (Timestamp, req).
- **Access:** Public read when `status == "active"`; Seller CRUD on own products (moderation fields server-controlled); Admin full control.
- **Indexes:** `(status, categoryId, effectivePrice ASC)`, `(status, soldCount DESC)`, `(status, createdAt DESC)`, `(sellerId, status, updatedAt DESC)`, `(status, searchKeywords ARRAY_CONTAINS)`.

### 8. `productVariants/{variantId}`
- **Fields:** `variantId` (string, req), `productId` (string, req), `sellerId` (string, req), `sku` (string, req), `attributes` (map e.g. `{ color: "Black", storage: "256GB" }`, req), `price` (number, req), `discountValue` (number), `effectivePrice` (number, req), `stock` (number, req), `imageUrl` (string|null), `isActive` (boolean, req).
- **Access:** Public read; Seller manages own; stock mutated via server transactions.
- **Indexes:** `(productId, isActive)`.

### 9. `carts/{uid}`
- **Fields:** `uid` (string, req), `items` (array of `{ productId, variantId|null, sellerId, quantity, addedAt }` — capped at 50 items), `couponCode` (string|null), `updatedAt` (Timestamp, req).
- **Access:** Owner read/write. Final prices/totals are **never** stored as trusted truth in `carts`.

### 10. `wishlists/{uid}` and `wishlists/{uid}/items/{productId}`
- **Fields:** `productId` (string, req), `addedAt` (Timestamp, req).
- **Access:** Owner read/write.

### 11. `addresses/{addressId}`
- **Fields:** `addressId` (string, req), `uid` (string, req), `fullName` (string, req), `phone` (string, req), `addressLine1` (string, req), `addressLine2` (string|null), `city` (string, req), `district` (string, req), `postalCode` (string, req), `isDefault` (boolean, req), `createdAt` (Timestamp).
- **Access:** Owner read/write.
- **Indexes:** `(uid, isDefault DESC, createdAt DESC)`.

### 12. `orders/{orderId}`
- **Fields:** `orderId` (string, req), `orderNumber` (string, e.g. `MN-2026-000142`, req), `checkoutGroupId` (string, req), `customerId` (string, req), `sellerId` (string, req), `storeId` (string, req), `storeName` (string, req), `status` (OrderStatus enum, req), `paymentStatus` (PaymentStatus enum, req), `subtotal` (number, req), `discountTotal` (number, req), `deliveryFee` (number, req), `totalAmount` (number, req), `currency` (`"LKR"`, req), `shippingAddress` (map, req), `deliveryInstructions` (string|null), `itemCount` (number, req), `statusHistory` (array of `{ status, changedBy, role, note, timestamp }`), `createdAt` (Timestamp, req), `updatedAt` (Timestamp, req).
- **Access:** Customer reads own (`customerId == uid`); Seller reads own (`sellerId == uid`) and updates fulfillment statuses only via Cloud Function; Admin reads/manages all. **No direct client writes.**
- **Indexes:** `(customerId, createdAt DESC)`, `(sellerId, status, createdAt DESC)`, `(paymentStatus, createdAt DESC)`, `(checkoutGroupId)`.

### 13. `orderItems/{orderItemId}`
- **Fields:** `orderItemId` (string, req), `orderId` (string, req), `customerId` (string, req), `sellerId` (string, req), `productId` (string, req), `variantId` (string|null), `title` (string, req), `sku` (string, req), `imageUrl` (string|null), `unitPrice` (number, req), `quantity` (number, req), `lineTotal` (number, req).
- **Access:** Customer, Seller (own order), Admin read-only.

### 14. `payments/{paymentId}`
- **Fields:** `paymentId` (string, req), `checkoutGroupId` (string, req), `orderIds` (string[], req), `customerId` (string, req), `method` (`"BANK_TRANSFER" | "BANK_DEPOSIT"`, req), `expectedAmount` (number, req), `currency` (`"LKR"`, req), `status` (PaymentStatus enum, req), `latestReceiptId` (string|null), `verifiedBy` (string|null), `verifiedAt` (Timestamp|null), `rejectionReason` (string|null), `createdAt` (Timestamp, req), `updatedAt` (Timestamp, req).
- **Access:** Customer reads own; Admin reads/verifies via Cloud Function.

### 15. `paymentReceipts/{receiptId}`
- **Fields:** `receiptId` (string, req), `paymentId` (string, req), `orderId` (string, req), `checkoutGroupId` (string, req), `customerId` (string, req), `referenceNumber` (string, req), `amountTransferred` (number, req), `transferDate` (string, req), `bankName` (string|null), `storagePath` (string, req), `mimeType` (string, req), `fileSize` (number, req), `status` (`"PENDING_VERIFICATION" | "APPROVED" | "REJECTED"`, req), `reviewedBy` (string|null), `reviewReason` (string|null), `reviewedAt` (Timestamp|null), `createdAt` (Timestamp, req).
- **Access:** Customer creates/reads own via server; Admin reads & reviews via Cloud Function.

### 16. `inventory/{inventoryId}` & `inventoryMovements/{movementId}`
- **`inventory`:** `inventoryId` (`productId` or `variantId`), `productId`, `variantId|null`, `sellerId`, `sku`, `quantity`, `reservedQuantity`, `lowStockThreshold`, `updatedAt`.
- **`inventoryMovements`:** `movementId`, `inventoryId`, `productId`, `sellerId`, `type` (`"INITIAL" | "RESTOCK" | "RESERVE" | "DEDUCT" | "RELEASE" | "ADJUSTMENT"`), `delta`, `balanceAfter`, `referenceOrderId|null`, `actorId`, `note`, `createdAt`.

### 17. `reviews/{reviewId}`
- **Fields:** `reviewId`, `productId`, `sellerId`, `customerId`, `customerName`, `orderId`, `rating` (1–5), `title`, `comment`, `images` (string[]), `isVerifiedPurchase` (boolean), `status` (`"published" | "reported" | "hidden"`), `createdAt`, `updatedAt`.
- **Indexes:** `(productId, status, createdAt DESC)`.

### 18. `notifications/{notificationId}`
- **Fields:** `notificationId`, `recipientId`, `recipientRole`, `type`, `title`, `message`, `link`, `isRead` (boolean), `createdAt`.
- **Indexes:** `(recipientId, isRead, createdAt DESC)`.

### 19. `activityEvents/{eventId}`
- **Fields:** `eventId`, `uid|null`, `customerName|null`, `eventType` (`"REGISTER" | "LOGIN" | "PRODUCT_VIEW" | "SEARCH" | "ADD_TO_CART" | "WISHLIST_ADD" | "CHECKOUT_START" | "ORDER_CREATED" | "RECEIPT_UPLOADED" | "PAYMENT_APPROVED" | "REVIEW_SUBMITTED"`), `category` (string), `description` (string), `productId|null`, `orderId|null`, `metadata` (map, privacy-safe), `createdAt`.
- **Indexes:** `(createdAt DESC)`, `(uid, createdAt DESC)`, `(eventType, createdAt DESC)`.

### 20. `promotions/{promotionId}`
- **Fields:** `promotionId`, `type` (`"COUPON" | "FLASH_DEAL" | "BANNER"`), `code|null`, `title`, `discountType`, `discountValue`, `minPurchaseAmount`, `usageLimit`, `usedCount`, `startsAt`, `endsAt`, `isActive`, `sellerId|null` (null = platform-wide).

### 21. `auditLogs/{logId}`
- **Fields:** `logId`, `actorId`, `actorRole`, `action` (e.g. `"PAYMENT_APPROVED"`, `"SELLER_APPROVED"`, `"ROLE_CHANGED"`), `targetCollection`, `targetId`, `details` (map), `createdAt`.
- **Access:** Append-only from Cloud Functions/Admin SDK. Admin read-only.

### 22. `platformSettings/{docId}`
- **`platformSettings/general`:** `brandName`, `defaultCurrency: "LKR"`, `defaultCommissionRate`, `requireProductModeration`, `deliveryFeeFlatLkr`, `freeDeliveryThresholdLkr`.
- **`platformSettings/bankDetails`:** `bankName`, `accountHolderName`, `accountNumber`, `branch`, `instructions`. **Restricted:** readable only by authenticated users during checkout/payment or Admins (never exposed publicly on unauthenticated endpoints if sensitive, or only necessary deposit instructions shown at checkout).
