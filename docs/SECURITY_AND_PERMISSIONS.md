# MarketNest – Security & Permissions Architecture

## 1. Role-Based Access Control (RBAC)

Roles are stored in **Firebase Auth Custom Claims** (`{ role: "customer" | "seller" | "admin" }`) AND mirrored in `users/{uid}.role` for queryability.

- **Source of Truth:** Firebase Auth ID Token custom claims verified on the server (`adminAuth.verifyIdToken(token)`) and in Firestore/Storage Security Rules (`request.auth.token.role`).
- **Privilege Escalation Prevention:** Ordinary users cannot write to `role`, `status`, `commissionRate`, `isVerified`, `isPublic`, `paymentStatus`, or `auditLogs`. Role promotions (e.g., Customer -> Seller upon admin approval) happen exclusively inside Cloud Functions.

### Permission Matrix

| Capability | Guest | Customer | Seller | Super Admin |
|---|---|---|---|---|
| Browse active products & public stores | Yes | Yes | Yes | Yes |
| Manage own cart, wishlist, addresses | Local only | Yes | Yes | Yes |
| Place order & upload payment receipt | No | Yes | Yes | Yes |
| View own orders & payment status | No | Own only | Own store orders | All |
| Update order fulfillment (`PACKED`, `SHIPPED`) | No | No | Own store orders (after `PAYMENT_APPROVED`) | All |
| Manage products & inventory | No | No | Own store only | All |
| Approve/reject seller applications | No | No | No | Yes |
| Approve/reject payment receipts | No | No | No | Yes |
| Configure bank details & commissions | No | No | No | Yes |
| View customer activity & audit logs | No | No | No | Yes |

---

## 2. Manual Payment Receipt Security

1. **Private Storage Path:** Receipts are stored at `payment-receipts/{customerId}/{orderId}/{receiptId}.{ext}` — never public.
2. **Strict Upload Validation:**
   - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`.
   - Maximum file size: `5 MB`.
   - Ownership check: `request.auth.uid == customerId` and order must belong to `customerId`.
3. **Separation of Evidence & Approval:**
   - Uploading a receipt sets `paymentStatus = "PENDING_VERIFICATION"`. It **never** marks an order as paid.
   - Only a Super Admin calling the trusted backend (`approvePaymentReceipt` / `rejectPaymentReceipt`) can transition payment status to `APPROVED` or `REJECTED`.
   - Every decision writes an immutable `auditLogs` record with `adminId`, `decision`, `reason`, and `serverTimestamp()`.

---

## 3. Checkout & Price Integrity

- Client submits only `{ items: [{ productId, variantId, quantity }], addressId, couponCode, deliveryInstructions }`.
- Server (Cloud Function / Admin SDK transaction) reads authoritative `products` / `productVariants` prices, discounts, promotions, and `inventory` counts from Firestore, validates stock, reserves/deducts stock atomically, calculates `LKR` totals, and writes `orders`, `orderItems`, and `payments`.

---

## 4. Additional Protections

- **Firebase App Check:** Enforced on Firestore, Storage, and Callable Cloud Functions in production to block unauthorized API clients.
- **Zod Input Validation:** Shared schemas in `src/lib/validations/` validate every form and API payload.
- **Environment Isolation:** `FIREBASE_PRIVATE_KEY` and Admin SDK credentials exist only in server environment variables (never prefixed with `NEXT_PUBLIC_`).
