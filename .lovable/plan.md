
# HM Jewellery — Full-Stack Build Plan

A luxury jewelry storefront + admin dashboard on the Lovable TanStack Start template, backed by your own Neon Postgres via Prisma.

## What you'll need to provide

1. **`DATABASE_URL`** — your Neon pooled connection string (starts with `postgresql://…neon.tech/…?sslmode=require`). I'll request it via the secure secret form; nothing is hardcoded.
2. **`SESSION_SECRET`** — I'll auto-generate a random 64-char value for signing session cookies (no action needed from you).

Everything else (images, content) uses placeholders you can swap later.

## Design system

- **Palette**: ivory background `#FBF8F1`, gold `#C9A24B` / champagne `#E4CB92`, ink black `#111` outlines. Semantic tokens defined in `src/styles.css` (`@theme`), no hardcoded colors in components.
- **Type**: Playfair Display (headings) + Inter (body), loaded via `<link>` in `__root.tsx` head.
- **Feel**: generous whitespace, 1px black outlines on cards/buttons/inputs, gold hover states, subtle serif wordmark "HM Jewellery".
- Fully responsive (mobile-first, tablet, desktop).

## Storefront routes

| Route | Purpose |
|---|---|
| `/` | Hero, featured collections, new arrivals, best sellers |
| `/shop` | Grid with filters (category, material, price) + sort |
| `/shop/$category` | Category-scoped listing |
| `/product/$slug` | Gallery, variants, stock, add-to-cart |
| `/cart` | Editable line items, subtotal, promo code field |
| `/checkout` | Shipping form + placeholder payment step + order summary → creates order |
| `/account` | Order history, saved addresses, wishlist (auth-gated) |
| `/about`, `/contact` | Brand story + contact form |
| `/auth/login`, `/auth/register` | Email + password |

Each route sets its own `head()` meta (title, description, og:title/description). Shareable pages get their own leaf `og:image` where a hero exists.

## Admin routes (role-gated `ADMIN`)

| Route | Purpose |
|---|---|
| `/admin` | Overview: total sales, order count, revenue chart, low-stock alerts |
| `/admin/products` | CRUD table, image upload, price/stock/category/material/featured |
| `/admin/orders` | List + status transitions (pending→processing→shipped→delivered/cancelled) |
| `/admin/customers` | Customer list + drill-down to their orders |
| `/admin/categories` | CRUD categories |

Denser table UI, same palette. A `_admin` pathless layout runs `beforeLoad` to reject non-admins.

## Cart

Client-side cart in `localStorage` (hydrated in `useEffect` to avoid SSR mismatch), merged into the DB `Order` at checkout.

---

## Technical section

### Stack

- TanStack Start (React 19, Vite 7) on Cloudflare Workers SSR — the existing template.
- **Prisma 6 with the `@prisma/adapter-neon` driver** and `@neondatabase/serverless`. This is the only Prisma path that runs on Workers (the standard Prisma engine can't). Output set to `prisma/generated/client` with `previewFeatures = ["driverAdapters"]`.
- No Lovable Cloud / Supabase — you own the Neon DB.

### Prisma schema (`prisma/schema.prisma`)

Models per your spec:

- `User(id, name, email @unique, passwordHash, role: Role, createdAt)` — `Role` enum `CUSTOMER | ADMIN`
- `Category(id, name, slug @unique)`
- `Product(id, slug @unique, name, description, price Decimal, material, categoryId, images String[], stockQuantity, isFeatured, createdAt, updatedAt)`
- `Order(id, userId, status: OrderStatus, total Decimal, shippingAddress Json, createdAt)` — enum `PENDING | PROCESSING | SHIPPED | DELIVERED | CANCELLED`
- `OrderItem(id, orderId, productId, quantity, priceAtPurchase Decimal)`
- `Address(id, userId, line1, line2?, city, state, postalCode, country)`
- `WishlistItem(id, userId, productId)` — unique `(userId, productId)`

### Prisma client wiring

`src/server/db.server.ts` — server-only module:

```ts
import { PrismaClient } from '../../prisma/generated/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { Pool } from '@neondatabase/serverless'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
export const prisma = new PrismaClient({ adapter: new PrismaNeon(pool) })
```

Imported only inside `.handler()` bodies of `createServerFn` functions (never at module scope of `*.functions.ts`, per template rules).

### Migrations & seed

- `bun add @prisma/client @prisma/adapter-neon @neondatabase/serverless` + dev deps `prisma`, `tsx`.
- `package.json` scripts: `db:generate`, `db:migrate` (`prisma migrate deploy`), `db:seed` (`tsx prisma/seed.ts`).
- Postinstall runs `prisma generate` so the client is available after `bun install`.
- After you paste `DATABASE_URL`, I'll run `bunx prisma migrate dev --name init` from the sandbox and then the seed.
- **Seed**: 5 categories (Rings, Necklaces, Earrings, Bracelets, Watches), ~4 products each with placeholder images (Unsplash jewelry URLs), one admin user (`admin@hm.local` / temporary password shown once in chat), one demo customer.

### Auth (email + password, session cookie)

- `bun add bcryptjs @oslojs/crypto @oslojs/encoding` for hashing + secure random session IDs.
- `Session` table (added to schema): `id, userId, expiresAt`.
- Server fns: `register`, `login`, `logout`, `getCurrentUser`. Session ID stored in an httpOnly, Secure, SameSite=Lax cookie signed with `SESSION_SECRET`.
- Router context exposes `auth: { user, isAuthenticated, isAdmin }` hydrated in `__root.tsx` from a `getCurrentUser` call.
- `_authenticated` layout gates `/account` and `/checkout`; `_admin` layout additionally requires `role === 'ADMIN'`.

### Server functions layout

- `src/lib/products.functions.ts` — `listProducts`, `getProduct`, `listCategories`, `adminUpsertProduct`, `adminDeleteProduct`
- `src/lib/orders.functions.ts` — `createOrder`, `listMyOrders`, `adminListOrders`, `adminUpdateOrderStatus`
- `src/lib/auth.functions.ts` — auth flows above
- `src/lib/wishlist.functions.ts`, `src/lib/addresses.functions.ts`
- `src/lib/admin-stats.functions.ts` — dashboard aggregates
- All admin fns re-check `role === 'ADMIN'` server-side (never trust the client gate alone).

### Data fetching

TanStack Query + Router integration per template rules: loaders call `context.queryClient.ensureQueryData(...)`, components read via `useSuspenseQuery`. Mutations use `useMutation` + `useServerFn` and invalidate the right keys.

### Image handling

Product images stored as URL strings in `Product.images` (String[]). Admin "upload" starts as a URL-paste field with placeholder Unsplash URLs; when you're ready to add real uploads, we can wire Cloudflare R2 or UploadThing in a follow-up.

### Charts

`recharts` (already common in shadcn stacks) for the revenue chart on `/admin`.

### Validation

`zod` schemas on every server fn `.inputValidator()` — length caps, email format, price bounds, enum whitelists.

### Files created (high level)

```
prisma/
  schema.prisma
  seed.ts
  migrations/…                (generated)
src/
  server/db.server.ts
  server/session.server.ts
  lib/*.functions.ts
  components/
    storefront/{Header,Footer,ProductCard,ProductGrid,Filters,CartDrawer,…}.tsx
    admin/{AdminShell,DataTable,ProductForm,OrderStatusBadge,…}.tsx
  routes/
    __root.tsx                (updated: fonts, meta, Header/Footer, auth context)
    index.tsx                 (rewritten: home)
    shop.tsx, shop.$category.tsx
    product.$slug.tsx
    cart.tsx
    _authenticated/checkout.tsx
    _authenticated/account.tsx
    about.tsx, contact.tsx
    auth/login.tsx, auth/register.tsx
    _admin.tsx                (role gate)
    _admin/admin.index.tsx
    _admin/admin.products.tsx, admin.products.$id.tsx
    _admin/admin.orders.tsx
    _admin/admin.customers.tsx
    _admin/admin.categories.tsx
  styles.css                  (tokens, fonts wired via __root)
```

### Order of operations

1. Install deps, add Prisma schema + client wiring, add `.env` handling.
2. Request `DATABASE_URL` secret (secure form) and generate `SESSION_SECRET`.
3. Run `prisma migrate dev --name init` + seed.
4. Build storefront routes and components with real DB reads.
5. Build auth + cart + checkout (order write).
6. Build admin dashboard + CRUD.
7. Verify: `bun run build`, then Playwright smoke test of `/`, `/shop`, `/product/<slug>`, login, admin gate.

### Out of scope (call out)

- Real payments (checkout is a placeholder that records the order as `PENDING`).
- Real image uploads (URL field for now).
- Email sending (order confirmations, password reset).

Say the word and I'll switch to build mode and start with dependency install + schema.
