# MarketNest – System Architecture

> **Tagline:** Everything You Need, All in One Marketplace.  
> **Default Region & Currency:** Sri Lanka (`LK`), Sri Lankan Rupee (`LKR`), designed for multi-country and multi-currency expansion.

---

## 1. Architectural Principles

1. **White-Label / Rebrandable Core:** All brand identity (name, tagline, logo paths, support contacts, theme tokens, default locale/currency) is centralized in `src/config/brand.ts` and CSS variables in `src/app/globals.css`. Renaming or rebranding requires zero structural code changes.
2. **Separation of Concerns:**
   - **Presentation (`src/app`, `src/components`)**: Next.js App Router pages, layouts, and reusable UI components.
   - **Domain Features (`src/features`)**: Feature-scoped modules (hooks, schemas, services, components) for `authentication`, `customers`, `sellers`, `products`, `categories`, `shopping-cart`, `wishlist`, `orders`, `payments`, `inventory`, `reviews`, `notifications`, and `analytics`.
   - **Core Infrastructure (`src/lib`, `src/services`, `src/stores`)**: Firebase client/admin SDKs, Zod validation schemas, RBAC permission guards, currency/date utilities, and Zustand client state.
   - **Trusted Backend (`functions/src`, `src/app/api`)**: Firebase Cloud Functions + Next.js server routes using Firebase Admin SDK. All price calculations, stock deductions, role assignments, payment approvals, and audit logs execute server-side.
3. **Zero-Trust Frontend:** The browser never determines final prices, discounts, stock availability, order totals, or user roles. Every mutation is validated with Zod and re-verified on the server.
4. **Scalable Data Access:** Denormalized read-optimized documents, pre-aggregated analytics counters, cursor-based pagination, and indexed search tokens (`searchKeywords`) ready for future Algolia/Typesense integration.

---

## 2. High-Level System Diagram

```
+-------------------------------------------------------------------+
|                        Client Browser (Next.js)                   |
|  Storefront  |  Customer Portal  |  Seller Portal  |  Admin Panel |
|  (SSR/RSC)   |  (App Router)     |  (App Router)   |  (App Router)|
+------+---------------+-------------------+----------------+-------+
       |               |                   |                |
       | Firebase Auth + App Check + HTTPS |                |
       v               v                   v                v
+-------------------------------------------------------------------+
|              Next.js Server / API Routes (Admin SDK)              |
|        Session verification, server-side reads, BFF endpoints     |
+------------------------------+------------------------------------+
                               |
       +-----------------------+-----------------------+
       v                       v                       v
+--------------+     +-------------------+     +--------------------+
|  Firestore   |     |  Cloud Functions  |     |  Firebase Storage  |
|  (Database)  |<--->|  (Trusted Logic)  |     |  (Media & Receipts)|
+--------------+     +---------+---------+     +--------------------+
                               |
             +-----------------+-----------------+
             v                 v                 v
     +--------------+  +--------------+  +---------------+
     |  FCM Push    |  |  Scheduled   |  |  Audit &      |
     |Notifications |  | Aggregations |  | Activity Logs |
     +--------------+  +--------------+  +---------------+
```

---

## 3. Directory Structure

```text
shopify/
├── src/
│   ├── app/
│   │   ├── (storefront)/        # Public marketplace, categories, search, product pages
│   │   ├── (customer)/          # Customer dashboard, orders, wishlist, addresses, receipts
│   │   ├── seller/              # Seller dashboard, store setup, products, inventory, orders
│   │   ├── admin/               # Super-admin dashboard, approvals, payments, analytics, audit
│   │   ├── auth/                # Login, register, seller signup, password reset, verify email
│   │   └── api/                 # Server-side Next.js API routes (session, health, etc.)
│   ├── components/
│   │   ├── ui/                  # shadcn/ui primitives
│   │   ├── layout/              # Headers, footers, sidebars, shells
│   │   ├── navigation/          # Category menus, search bar, breadcrumbs
│   │   ├── products/            # Product cards, grids, galleries, variant selectors
│   │   ├── cart/                # Cart drawer, cart items, summary
│   │   ├── checkout/            # Checkout steps, address form, bank transfer instructions
│   │   ├── dashboard/           # Shared KPI cards, data tables, status badges
│   │   ├── analytics/           # Recharts wrappers and date-range filters
│   │   └── forms/               # Reusable form controls
│   ├── config/
│   │   └── brand.ts             # Brand name, tagline, currency (LKR), locale, feature flags
│   ├── constants/               # Order statuses, payment statuses, initial categories, roles
│   ├── features/                # Domain-driven feature modules
│   ├── hooks/                   # Shared React hooks (debounce, media query, auth)
│   ├── lib/
│   │   ├── firebase/            # Client SDK, Admin SDK, Emulator connectors
│   │   ├── permissions/         # RBAC helpers and route/action guards
│   │   ├── utilities/           # Currency formatting (LKR), date, slug, CSV export
│   │   └── validations/         # Shared Zod schemas
│   ├── services/                # Data access & Cloud Function callers
│   ├── stores/                  # Zustand stores (cart, UI, recently viewed)
│   └── types/                   # Global TypeScript interfaces
├── functions/
│   └── src/                     # Firebase Cloud Functions (TypeScript)
│       ├── auth/                # Role claims, user provisioning
│       ├── products/            # Search keyword indexing, moderation hooks
│       ├── orders/              # Multi-vendor order creation, status transitions
│       ├── payments/            # Receipt verification, approval/rejection, audit trail
│       ├── inventory/           # Atomic stock reservation & movement logging
│       ├── sellers/             # Seller application approval & store activation
│       ├── analytics/           # Event-driven & scheduled metric aggregation
│       ├── notifications/       # In-app + FCM dispatch
│       └── scheduled/           # Daily/monthly rollups, stale reservation cleanup
├── firebase/
│   ├── firestore.rules
│   ├── firestore.indexes.json
│   └── storage.rules
├── tests/
│   ├── unit/                    # Vitest unit tests
│   ├── integration/             # Vitest + Emulator integration tests
│   ├── security/                # Firestore & Storage rules tests
│   └── e2e/                     # Playwright end-to-end tests
├── docs/                        # Architecture, schema, security, roadmap, progress
├── .env.example
├── firebase.json
├── package.json
└── README.md
```

---

## 4. Multi-Vendor Order & Payment Flow

1. **Multi-Vendor Cart Splitting:** A customer can add items from multiple sellers into one cart. At checkout, the backend creates:
   - One **Parent Checkout / Order Group** (`checkoutGroupId`) for customer reference and combined bank transfer.
   - Separate **Seller Sub-Orders** (`orders` documents, one per seller) so each seller independently packs, ships, and fulfills their items without seeing other sellers' orders.
2. **Manual Bank-Transfer Payment:**
   - Orders start in `PENDING_PAYMENT` with payment status `NOT_SUBMITTED`.
   - Customer views admin-configured bank details and uploads a receipt (`image/*` or `application/pdf`) to a private Firebase Storage path.
   - Payment status moves to `PENDING_VERIFICATION` and order status moves to `PAYMENT_REVIEW`.
   - **Only a Super Admin** can approve or reject the receipt. Approval records an immutable `auditLogs` entry and moves the order to `PAYMENT_APPROVED` -> `PROCESSING`.

---

## 5. Currency & Localization Strategy

- Default currency: `LKR` (`Rs.` / `LKR`), stored in **minor units or exact decimal numbers** consistently via `formatCurrency(amount, currencyCode)` in `src/lib/utilities/currency.ts`.
- Platform settings (`platformSettings/general`) store `defaultCurrency`, `supportedCurrencies`, `countryCode: "LK"`, and configurable delivery fee rules so expanding to new countries/currencies later requires only configuration updates.
