# MarketNest – API & Cloud Functions Reference

All protected endpoints verify the `HttpOnly` Firebase session cookie (`mn_session`) via `getServerSessionUser()` and enforce RBAC (`customer`, `seller`, `admin`) on the server.

---

## 1. Authentication & Onboarding

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/session` | Firebase ID Token | Verifies token, provisions `users/{uid}` as `customer`, sets `mn_session` cookie |
| `DELETE` | `/api/auth/session` | Any | Clears `mn_session` cookie |
| `GET` | `/api/auth/me` | Authenticated | Returns authoritative `UserProfile` |
| `POST` | `/api/sellers/apply` | Customer | Submits `sellerApplications` with forced `status: "pending"` |

---

## 2. Customer & Checkout

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/checkout` | Authenticated | Recalculates LKR prices/discounts/delivery server-side, splits multi-vendor cart into seller `orders` |
| `GET/POST/DELETE` | `/api/customer/addresses` | Authenticated | Manage saved Sri Lanka delivery addresses |
| `GET` | `/api/customer/orders` | Authenticated | Lists orders owned by `user.uid` |
| `PATCH` | `/api/customer/profile` | Authenticated | Updates safe profile fields (`displayName`, `phone`) |
| `GET/PATCH` | `/api/notifications` | Authenticated | Lists and marks in-app notifications as read |
| `POST` | `/api/reviews` | Authenticated | Submits verified-purchase review (requires `DELIVERED` order) |

---

## 3. Orders & Manual Payments

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/orders/[id]` | Owner / Seller / Admin | Fetches order details and `orderItems` |
| `POST` | `/api/orders/[id]/cancel` | Owner / Admin | Cancels eligible order (before `SHIPPED`) |
| `POST` | `/api/orders/[id]/return` | Owner / Admin | Requests return for `DELIVERED` order |
| `GET/POST` | `/api/payments/receipts` | Customer / Admin | Lists or submits bank-transfer receipt (`PENDING_VERIFICATION`) |

---

## 4. Seller Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET/POST` | `/api/seller/products` | Seller / Admin | Lists or creates seller products + initial inventory |
| `PATCH/DELETE` | `/api/seller/products/[id]` | Owner Seller / Admin | Updates or archives product |
| `GET/POST` | `/api/seller/inventory` | Seller / Admin | Transactional stock adjustments preventing negative inventory |
| `GET/PATCH` | `/api/seller/orders` | Seller / Admin | Lists seller orders and updates fulfillment after `PAYMENT_APPROVED` |
| `GET/PATCH` | `/api/seller/store` | Seller / Admin | Updates store branding (`name`, `description`, `city`) |

---

## 5. Super Admin Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/overview` | Admin | Real-time platform KPIs and order status distribution |
| `POST` | `/api/admin/payments/review` | Admin | Approves/rejects payment receipt with immutable `auditLogs` |
| `GET/POST` | `/api/admin/seller-applications` | Admin | Approves/rejects sellers & sets Auth Custom Claims (`role: "seller"`) |
| `GET/PATCH` | `/api/admin/users` | Admin | Lists users and suspends/activates accounts |
| `GET/PATCH` | `/api/admin/bank-details` | Auth (`GET`) / Admin (`PATCH`) | Reads/updates `platformSettings/bankDetails` |
| `GET` | `/api/admin/categories` | Admin | Lists marketplace categories |
| `GET/POST` | `/api/admin/promotions` | Admin | Lists/creates coupon codes & promotions |
| `GET` | `/api/admin/activity` | Admin | Lists privacy-safe `activityEvents` |
| `GET` | `/api/admin/audit-logs` | Admin | Lists immutable `auditLogs` |

---

## 6. Firebase Cloud Functions (`functions/src/index.ts`)
- `healthCheck`: HTTP v2 health endpoint for Firebase Functions.
- Ready for scheduled daily/monthly analytics rollups and background triggers (`onDocumentCreated` / `onSchedule`) as traffic scales.
