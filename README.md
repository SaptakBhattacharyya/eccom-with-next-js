# Eccom — Full-Stack Next.js E-Commerce Platform

A full-stack e-commerce storefront and backoffice operations platform built with **Next.js 16 (App Router, TypeScript, Turbopack)**, **MongoDB + Mongoose**, **Auth.js v5**, **Zustand**, **Zod + React Hook Form**, and **Tailwind CSS v4**.

- **Repository:** https://github.com/SaptakBhattacharyya/eccom-with-next-js
- **Live Demo (Vercel):** _Pending Vercel deployment URL_

---

## Key Features

### Customer & Storefront Side
- **Storefront & Discovery:** Curated home page (`/`) with category showcase, Featured Products, and New Arrivals; ISR-cached catalog (`/products`) with search, category/subcategory filters, brand chips, price range presets, sorting, and server-side pagination.
- **Dynamic & Nested Browsing:** Category routes (`/categories`, `/categories/[...slug]`, `/shop/[...slug]`, `/store/[[...slug]]`) and product detail views (`/products/[id]`) with multi-image gallery, interactive variant selection, real-time stock counts, quantity stepper, wishlist toggle, and related items.
- **Persistent Guest & Authenticated Cart:** Guest items persist across page reloads via Zustand + `localStorage`. On checkout (`/checkout`) or login, guest cart items merge automatically with MongoDB without duplicate lines.
- **Authentication & Route Protection:** Credentials login/registration (`/login`, `/register`) and Google OAuth powered by Auth.js v5 (`bcryptjs` password hashing + JWT role claims). Protected routes preserve the requested `callbackUrl` via `src/proxy.ts` and server layout guards.
- **Cash on Delivery (COD) Checkout & Orders:** React Hook Form + Zod validated shipping form, atomic stock deduction on order placement, order confirmation page (`/orders/[id]/success`), status tabs on `/orders`, timeline audit trail on `/orders/[id]`, pre-ship order cancellation, and post-delivery return requests within the 7-day window.
- **Verified Purchase Reviews:** Only users with a `DELIVERED` order containing a given product can submit or edit a review on `/products/[id]`; product rating and review count update automatically.

### Admin Side (`/admin`)
- **Isolated Backoffice Panel:** Visually distinct dark slate/indigo layout protected at layout, Server Action, and API Route levels (`ADMIN` role required; authenticated `USER` visitors see an Access Denied page, guests redirect to `/login?callbackUrl=...`).
- **Real-Time Aggregation Dashboard (`/admin`):** MongoDB `aggregate()` metrics covering Order Statistics (Total, Pending, Confirmed/Shipped, Delivered, Cancelled/Rejected, Return Requests), Revenue Ledger (Today, Yesterday, This Week, Last Week, This Month, Total Net Revenue), 7-Day Revenue Trend bar chart, Gross Sales vs Refunds breakdown, Low-Stock alerts (`stock <= 5`), Top-Selling Products, and Recent Orders.
- **Order Lifecycle Management (`/admin/orders`, `/admin/orders/[id]`):** Filterable order search and one-click valid status transitions (`Confirm Order`, `Mark Shipped`, `Mark Delivered`, `Reject Order`, `Approve Return`, `Reject Return`) backed by the shared state machine and atomic concurrency guards.
- **Product CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`):** React Hook Form + Zod editor supporting variants, gallery URLs, immediate catalog cache invalidation (`{ expire: 0 }`), and safe soft-deletion (`isActive: false`) if referenced in historical orders.
- **User & Review Moderation (`/admin/users`, `/admin/reviews`):** Account directory with order counts and review moderation controls.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.5.0` (App Router, Turbopack, Cache Components, Server Actions, Route Handlers) |
| Language & UI | React `19.3.1`, TypeScript (strict), Tailwind CSS v4 |
| Database & ODM | MongoDB + Mongoose `^9.13.2` (`src/models/`) |
| Authentication | Auth.js v5 (`next-auth@^5.0.0-beta.32`, Credentials + Google OAuth, `bcryptjs`) |
| Forms & Validation | Zod `^4.6.7`, React Hook Form `^7.93.0`, `@hookform/resolvers@^7.0.12` |
| Client Store | Zustand `^5.1.0` (`persist` middleware) |

---

## Setup & Local Development

### 1. Prerequisites
- Node.js `20+` (verified on `v22.20.0`)
- Running MongoDB instance (local `mongod` or MongoDB Atlas URI)

### 2. Environment Variables
Copy `.env.example` to `.env.local` inside `eccom/` and fill in your values. Never expose server secrets under `NEXT_PUBLIC_*`.

```dotenv
# Public storefront config (browser-safe; never place secrets in NEXT_PUBLIC_* variables)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_STORE_NAME=Eccom

# Server-only database config
MONGODB_URI=mongodb://127.0.0.1:27017/eccom

# Server-only Auth.js configuration
AUTH_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=optional-google-oauth-client-id
GOOGLE_CLIENT_SECRET=optional-google-oauth-client-secret
```

### 3. Install Dependencies & Seed the Database

```bash
cd eccom
npm install
npm run seed
```

`npm run seed` (`tsx scripts/seed.ts`) imports the 16 curated products from `product.json`, configures featured and low-stock items, and creates demo user accounts along with sample order/review history.

### 4. Run Locally

```bash
# Development server
npm run dev

# Production build & start
npm run build
npm run start
```

### 5. Verification Commands

```bash
npx --no-install tsc --noEmit
npm run lint
npm run build
```

---

## Test Accounts (Seeded)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@eccom.dev` | `Admin@123` |
| **Customer** | `customer@eccom.dev` | `Customer@123` |

---

## API Surface

Business logic lives in shared services (`src/lib/services/`) reused across Server Actions and REST Route Handlers:

| Endpoint | Methods | Access |
| --- | --- | --- |
| `/api/products` | `GET`, `POST` | `GET` public, `POST` Admin |
| `/api/products/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | `GET` public, mutations Admin |
| `/api/products/[id]/reviews` | `GET` | Public |
| `/api/cart` | `GET`, `PUT` | Authenticated user |
| `/api/wishlist` | `GET`, `POST`, `PUT` | Authenticated user |
| `/api/orders` | `GET` | Customer (own orders), Admin (all orders) |
| `/api/orders/[id]` | `GET`, `PATCH` | `GET` Owner/Admin, `PATCH` Admin |
| `/api/reviews/[id]` | `DELETE` | Review author or Admin |
| `/api/admin/stats` | `GET` | Admin only |
| `/api/auth/register` | `POST` | Public |
| `/api/health` | `GET` | Public |

---

## Order Status Workflow & Revenue Rules

### State Machine (`src/lib/order-status.ts`)

Both the server (`transitionOrderStatus` in `src/lib/services/order.service.ts`) and UI (`AdminOrderTransitionActions`, `OrderUserActions`) read from the same transition map (`ORDER_TRANSITIONS`). Invalid or out-of-order transitions are rejected with `409 Conflict`. Every status change appends an entry to `statusHistory` and executes via atomic `findOneAndUpdate({ _id, status: currentStatus })`.

| Current Status | Next Status | Allowed Role | Reason Required | Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | Admin | Yes | Restores item stock; terminal |
| `PENDING` | `CANCELLED` | User / Admin | Yes | Restores item stock; terminal |
| `CONFIRMED` | `SHIPPED` | Admin | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Restores item stock; terminal |
| `CONFIRMED` | `CANCELLED` | User / Admin | Yes | Restores item stock; terminal |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt`; creates `SALE` `RevenueEntry` (`+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | User | Yes | Allowed within `7` days of `deliveredAt` (`RETURN_WINDOW_DAYS`) |
| `RETURN_REQUESTED` | `RETURNED` | Admin | No (optional note) | Restores item stock; creates `REFUND` `RevenueEntry` (`-total`); terminal |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | Terminal |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) permit no further transitions.

### Inventory & Revenue Ledger Rules
1. **Stock Deduction & Restoration:** Stock is decremented atomically with `stock >= quantity` checks when a Cash on Delivery order is placed (`PENDING`), and automatically restored (`$inc: { stock: item.quantity }`) when an order moves to `CANCELLED`, `REJECTED`, or `RETURNED`.
2. **Revenue Recognition (`RevenueEntry`):** Cash on Delivery orders record a `SALE` ledger entry (`+order.total`) only upon reaching `DELIVERED`, rather than at `PENDING` placement.
3. **Refund Accounting:** Approving a return (`RETURNED`) inserts a negative `REFUND` ledger entry (`-Math.abs(order.total)`), reducing Net Revenue without mutating historical `SALE` entries. Duplicate ledger writes per `(order, type)` are prevented with existence checks.
4. **Dashboard Aggregations (`src/lib/date-ranges.ts` & `src/lib/services/stats.service.ts`):** All dashboard metrics (`Today`, `Yesterday`, `This Week` starting Monday 00:00 UTC, `Last Week`, `This Month`, `Total Net Revenue`, and the 7-day trend) are computed in MongoDB using UTC date boundaries over net `RevenueEntry.amount`.

---

## State Management & Cart Sync (Assignment 14)

- **Why Zustand for Cart & Wishlist (`src/lib/stores/cart.store.ts`, `wishlist.store.ts`):** Cart and wishlist state is shared globally across unrelated UI trees (navbar badge, catalog card heart toggles, product detail controls, cart page, and checkout summary) and must survive full-page refreshes while browsing as a guest via `persist` (`localStorage` keys `eccom-cart-storage` and `eccom-wishlist-storage`). Client reads from persisted Zustand state are gated with `useMounted()` (`useSyncExternalStore` in `src/hooks/useMounted.ts`) so SSR HTML and client hydration match cleanly without React `#418` mismatches.
- **Why Local UI State Stays Local:** Ephemeral UI state — selected variant chips (`ProductPurchasePanel`), pre-add quantity counters (`QuantitySelector`), dropdown open states (`UserDropdown`), confirmation dialogs (`OrderUserActions`, `AdminOrderTransitionActions`, `AdminProductRowActions`), and form inputs/validation errors (React Hook Form + `useActionState`) — stays scoped to the owning component instead of inflating global store state.
- **Why No Zustand Context Provider Is Needed:** Zustand stores created via `create()` operate outside React's tree via hook selectors (`useCartStore((s) => s.items)`), avoiding Context Provider boilerplate and preventing top-down tree re-renders when a single badge count updates. (`AuthSessionProvider` wraps NextAuth's `SessionProvider` separately for session reactivity.)
- **Why Backend Product/Order Data Is Not Stored as Truth in Zustand:** Catalog prices, stock availability, and order histories change on the server. Server Components and `'use cache'` ISR functions (`src/lib/catalog.ts`) remain the authoritative source for catalog reads, while `/api/cart` and `placeOrder` always re-hydrate live prices, active status, and clamp quantities against MongoDB stock.
- **Authenticated Cart & Wishlist Sync:**
  - `cart.store.ts` persists `ownerUserId: string | null` alongside `items`. Guest additions keep `ownerUserId: null`.
  - On Credentials login/registration (`AuthForm.tsx`), `syncCartOnLoginAction` merges guest items into the user's MongoDB `CartModel` **before** navigating or calling `useSession().update()`, setting `ownerUserId` to the signed-in user ID to eliminate concurrent double-merges.
  - `StoreSyncController.tsx` oversees ongoing synchronization: on initial authenticated mount (including OAuth redirects), it merges only when `ownerUserId === null` and fetches `/api/cart` cleanly otherwise; while authenticated, mutations persist to MongoDB using `PUT /api/cart` (`mode: "replace"`, `keepalive: true`) guarded by snapshot diffing (`lastSyncedSnapshotRef`) to prevent stale skips across rapid navigations; on logout (`UserDropdown`, `AdminHeader`), `resetCartSession()` clears local Zustand state and `ownerUserId` while leaving the user's database cart intact for future logins or another browser.

---

## Screenshots

### Storefront Home
![Storefront Home](eccom/docs/screenshots/storefront-home.png)

### Product Catalog & Sidebar Filters
![Product Catalog](eccom/docs/screenshots/storefront-products.png)

### Product Detail & Verified Reviews
![Product Detail](eccom/docs/screenshots/product-detail.png)

### Shopping Cart
![Shopping Cart](eccom/docs/screenshots/cart-page.png)

### Admin Dashboard
![Admin Dashboard](eccom/docs/screenshots/admin-dashboard.png)

### Admin Order Detail & State Machine Controls
![Admin Order Detail](eccom/docs/screenshots/admin-order-detail.png)

---

## Deployment Notes (Vercel + MongoDB Atlas)

1. Provision a MongoDB Atlas cluster, allow network access, and obtain the connection string.
2. Push this repository to GitHub (`eccom/.env.local` is ignored by `.gitignore`; `.env.example` is tracked as the template).
3. Import the project into Vercel (set Root Directory to `eccom`), configure all variables from `.env.example` in Vercel Environment Variables (`NEXT_PUBLIC_APP_URL` set to your `https://...` domain), and register Google OAuth authorized redirect URI `<NEXT_PUBLIC_APP_URL>/api/auth/callback/google` if using Google sign-in.
4. Run `MONGODB_URI="<atlas-uri>" npm run seed` once against the production database to populate initial products and test accounts.
