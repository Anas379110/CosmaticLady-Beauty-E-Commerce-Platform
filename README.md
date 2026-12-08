# Cosmetic Lady — Beauty E-Commerce Platform

Arabic (RTL) online store for cosmetics aimed at the Syrian market. Customers browse products, fill a cart, and place an order with **cash on delivery** or **Sham Cash** (manual transfer: the customer enters the transfer reference and the store confirms it). Store staff manage products and orders from an admin panel.

## What is built
- Storefront: product list with categories, product page, cart (kept in the browser), checkout form, order confirmation page.
- Orders: validated with Zod; stock is decremented inside one database transaction, so two buyers cannot take the last unit; cancelling an order puts its stock back once.
- Admin panel (`/admin`): password login (signed, HTTP-only cookie, 8 hours), add/remove products, view orders, change order status. Products that already appear in orders are deactivated instead of deleted, so order history stays intact.
- Full Arabic RTL interface, Tailwind CSS.
- API: `GET /api/health`, `GET /api/products`, `POST /api/orders`, and admin routes under `/api/admin/*`.

## Stack
Next.js 14 (App Router) · TypeScript · Prisma 6 (pg driver adapter, no native engine) · PostgreSQL · Tailwind CSS · Zod · Docker.

## Honest limits
- The original description mentioned Supabase auth. This build does **not** use Supabase: the database is plain PostgreSQL (Neon in the hosted instance) and there is a single admin password instead of customer accounts. Customers check out as guests.
- Sham Cash is not integrated through an API. It is a manual transfer flow: the store checks the reference against its own Sham Cash account.
- The catalog starts empty. Products are added from the admin panel; nothing is pre-filled.
- Product images are optional URLs; there is no image upload.

## Run locally
```bash
cp .env.example .env        # set DATABASE_URL and ADMIN_PASSWORD
npm ci
npx prisma migrate deploy
npm run dev
```

## Docker
```bash
docker build -t cosmetic-lady .
docker run -p 8000:8000 -e DATABASE_URL=postgresql://... -e ADMIN_PASSWORD=... cosmetic-lady
```
The container applies database migrations on start, then serves on port 8000. `HEALTHCHECK` calls `/api/health`.

## Tests (run in GitHub Actions on every push)
- `npm run lint` (TypeScript), `npm test` (unit tests: cart, validation, admin token).
- `npm run e2e`: end-to-end script against a real PostgreSQL (login, product CRUD, stock, orders, cancellation, pages).
- A second job builds the Docker image, runs it next to a PostgreSQL container, and runs the same end-to-end script against it.

## Environment
| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `ADMIN_PASSWORD` | Admin login password and cookie signing secret |
