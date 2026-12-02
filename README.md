# PageTurner — Full-Stack Indie & Thrifted Bookstore

PageTurner is a cozy neighborhood online bookstore offering **Indie Books** (new releases & independent voices) and **Thrifted Treasures** (inspected pre-loved books). This project upgrades the original static PageTurner website into a full-stack web application while preserving its original design system, assets, book catalogue, and user experience.

---

## Features

- **Database-Driven Book Catalogue (57 Books)**: All indie and thrifted books across Fiction, Mystery & Thriller, Academic, Non-Fiction, and Poetry are stored in Supabase PostgreSQL and served via the Express REST API.
- **Search, Filters & Sorting**: Search by title or author, filter by collection (`Indie` / `Thrifted` / `All`), category, thrifted condition (`Like New`, `Good`, `Acceptable`), price range slider, customer rating, and sort order.
- **Book Detail Pages**: Dynamic book details, cover gallery, wishlist toggle, and **New Copy vs. Thrifted Copy** selection cards.
- **Supabase Authentication**: Email & password Sign Up, Log In, Log Out, and session persistence via Supabase Auth.
- **Persistent Shopping Cart & Wishlist**: Add/remove items, adjust quantities (with validation), apply promo code (`COZYREADS` for ₹100 off), and sync cart & wishlist to Supabase when logged in (plus `localStorage` fallback for guests).
- **Real Database-Backed Checkout & Orders**: Validates shipping details, computes authoritative totals on the backend, saves orders and line items to Supabase `orders` and `order_items` tables, clears the cart after success, and displays persistent order confirmation. *(Payment uses a clearly labeled simulated demo card step.)*
- **Order History**: Logged-in users can view their past orders, order numbers, items, and totals at `/orders` (strictly isolated per user via JWT verification & Supabase RLS).

---

## Tech Stack

- **Frontend**: React 19, Vite 6, React Router, `@supabase/supabase-js`, original PageTurner CSS design system
- **Backend**: Node.js, Express.js REST API
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth + Row Level Security (RLS)

---

## Folder Structure

```text
Pageturner1/
├── _backup_original/         # Complete backup of the original static site
├── assets/                   # Original image assets
├── supabase/
│   ├── schema.sql            # PostgreSQL tables, RLS policies, grants, trigger, & 57-book seed
│   ├── fix_permissions.sql   # Non-destructive table GRANT fix for Supabase
│   └── additional_books.sql  # Safe idempotent SQL to add the 29 expanded books to an existing DB
├── server/
│   ├── .env.example          # Required backend environment variables
│   ├── package.json
│   ├── src/
│   │   ├── app.js            # Express app setup
│   │   ├── index.js          # Server entry point (port 5000)
│   │   ├── seed.js           # Optional Node seed script
│   │   ├── config/supabase.js
│   │   ├── data/booksSeed.js
│   │   ├── middleware/auth.js
│   │   └── routes/           # books, orders, favorites, cart
│   └── tests/api.test.js     # Automated API integration tests
├── client/
│   ├── .env.example          # Required frontend environment variables
│   ├── index.html
│   ├── vite.config.js        # Vite config with /api proxy to Express
│   ├── public/assets/        # Book covers & artwork served by Vite
│   └── src/
│       ├── components/       # Header, Footer, BookCard, AuthModal
│       ├── context/          # AuthContext, StoreContext (cart & wishlist)
│       ├── lib/              # supabase.js, api.js
│       ├── pages/            # HomePage, CatalogPage, BookDetailPage, CheckoutPage, SuccessPage, OrdersPage
│       └── styles/style.css  # Migrated PageTurner stylesheet
├── package.json              # Root scripts to run/build/test both client & server
└── README.md
```

---

## 1. Supabase Setup Instructions

1. Create a free project at [https://supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard, paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - This creates the `books`, `profiles`, `orders`, `order_items`, `favorites`, and `cart_items` tables.
   - Enables Row Level Security (RLS) policies and auto-creates a user profile on signup.
   - Seeds all **28 original PageTurner books** into `public.books`.
3. *(Optional for fast classroom demos)*: In Supabase Dashboard → **Authentication → Providers → Email**, you can disable **"Confirm email"** so newly signed-up accounts are logged in immediately without checking an email inbox.
4. Go to **Project Settings → API** and copy:
   - **Project URL** (`SUPABASE_URL`)
   - **anon public key** (`SUPABASE_ANON_KEY`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY`)

---

## 2. Environment Variables

Create the two `.env` files from the provided examples:

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_URL=
```

> **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` in `client/.env` or any frontend file. Only the public `VITE_SUPABASE_ANON_KEY` belongs in `client/.env`.

---

## 3. Installation & Running the Project

### Install Dependencies
From the `Pageturner1` root folder:
```bash
npm install
npm run install:all
```
*(In PowerShell on Windows, if `npm` scripts are blocked by execution policy, use `npm.cmd` instead of `npm`.)*

### Run Both Frontend & Backend Together
```bash
npm run dev
```
- **Frontend (Vite + React)**: `http://localhost:5173`
- **Backend (Express API)**: `http://localhost:5000`

### Or Run Separately
```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client
```

---

## 4. API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & Supabase config status |
| `GET` | `/api/books` | Public | Fetch/search/filter/sort books (`type`, `search`, `category`, `condition`, `maxPrice`, `minRating`, `bestseller`, `sort`) |
| `GET` | `/api/books/:id` | Public | Fetch single book and New/Thrifted sibling variants |
| `POST` | `/api/orders` | Optional JWT | Validate checkout form, compute totals server-side, save order + items to Supabase |
| `GET` | `/api/orders` | Required JWT | Fetch logged-in user's order history |
| `GET` | `/api/orders/:orderNumber` | Optional JWT | Fetch order confirmation details (enforces ownership for user orders) |
| `GET` | `/api/favorites` | Required JWT | Fetch user's wishlist |
| `POST` | `/api/favorites` | Required JWT | Add book to wishlist |
| `DELETE` | `/api/favorites/:bookId` | Required JWT | Remove book from wishlist |
| `GET` | `/api/cart` | Required JWT | Fetch user's saved cart |
| `PUT` | `/api/cart` | Required JWT | Sync user's cart items |

---

## 5. Testing

### Run Automated Backend API Tests
```bash
npm test
```

### Build Frontend Production Bundle
```bash
npm run build
```

### Manual Demo & Verification Flow
1. Open `http://localhost:5173` and verify Best Sellers and cover images load from Supabase.
2. Search for a book or click **Indie Books** / **Thrifted Books** and test Category, Condition, Price, Rating, and Sort filters.
3. Click a book to open its Detail Page, inspect New vs. Thrifted pricing, toggle Wishlist, and click **Add to Cart**.
4. Click the User icon in the header and **Sign Up** or **Log In** with email & password.
5. Open the Cart/Checkout page, adjust quantities, try promo code `COZYREADS`, fill in shipping details, and click **Place Order**.
6. Verify the **Order Confirmed!** page shows your `PT-xxxxxx` order number, total, and items; refresh the page and confirm it persists.
7. Click **Orders** in the header to inspect your **Order History** and **Saved Wishlist**; refresh and verify session & orders remain intact.
