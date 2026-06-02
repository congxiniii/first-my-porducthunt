# LaunchPad — Daily Product Discovery MVP

A ProductHunt-inspired daily product discovery platform built with **React 19**, **Supabase**, and **Tailwind CSS**.

## Features

- **Daily Product Listings** — Browse products by launch date, sorted by votes
- **Product Details** — Click into any product for full info
- **Voting** — Upvote products with atomic operations and debounce protection
- **Submit Products** — Anyone can submit a product (published immediately)
- **Date Navigation** — Browse previous/next days or jump to today
- **Leaderboard** — Top 5 products sidebar for each day
- **Infinite Scroll** — Paginated product list with IntersectionObserver
- **Visitor ID** — Privacy-first anonymous voting via hashed UUID

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript |
| Build | Vite 6 |
| Data Fetching | TanStack Query v5 |
| Styling | Tailwind CSS 3 + shadcn/ui patterns |
| Backend/Database | Supabase (PostgreSQL) |
| Auth | None (anonymous visitor-based) |
| Deploy | Static via Vite build |

## Project Structure

```
producthunt-mvp/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── supabase/
│   ├── schema.sql          # Database tables + indexes
│   ├── seed.sql            # Mock data (8 products)
│   └── rpc_vote.sql        # Atomic vote function
├── src/
│   ├── main.tsx            # Entry point
│   ├── App.tsx             # Router
│   ├── index.css           # Global styles + CSS variables
│   ├── types/index.ts      # TypeScript interfaces
│   ├── lib/
│   │   ├── supabase.ts     # Supabase client
│   │   ├── visitor.ts      # Anonymous visitor ID generation
│   │   └── utils.ts        # Date helpers, cn() utility
│   ├── hooks/
│   │   ├── useProducts.ts          # Product list (infinite query)
│   │   ├── useProduct.ts           # Single product
│   │   ├── useTopProducts.ts       # Top 5 sidebar
│   │   ├── useVote.ts              # Vote mutation + hasVoted check
│   │   └── useSubmitProduct.ts     # Product submission + validation
│   ├── components/
│   │   ├── Layout.tsx              # App shell with header/footer
│   │   ├── ProductCard.tsx         # Product card (list + sidebar)
│   │   ├── ProductCardSkeleton.tsx # Loading skeleton
│   │   ├── TopProducts.tsx         # Sidebar top 5 leaderboard
│   │   ├── DateNavigator.tsx       # ← / Today / → controls
│   │   ├── VoteButton.tsx          # Upvote button with debounce
│   │   └── EmptyState.tsx          # Empty day state
│   └── pages/
│       ├── HomePage.tsx            # Daily product list + sidebar
│       ├── ProductDetailPage.tsx   # Full product detail view
│       └── SubmitProductPage.tsx   # Product submission form
└── README.md
```

## Getting Started

### 1. Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase project (free tier works)

### 2. Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set Up Supabase

#### Option A: Supabase Cloud

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run:
   - `supabase/schema.sql`
   - `supabase/rpc_vote.sql`
   - `supabase/seed.sql` (optional — for mock data)

#### Option B: Supabase Local (Docker)

```bash
npx supabase init
npx supabase start
# Run migrations
npx supabase db reset
```

### 5. Run Dev Server

```bash
npm run dev
```

Opens at `http://localhost:5173`

### 6. Build for Production

```bash
npm run build
```

Output in `dist/` — deploy to any static host (Vercel, Netlify, Cloudflare Pages, etc.).

## Database Schema

### `products`
| Column | Type | Description |
|--------|------|-------------|
| id | BIGSERIAL | Primary key |
| name | VARCHAR(100) | Product name |
| tagline | VARCHAR(200) | Short tagline |
| description | TEXT | Full description |
| website_url | TEXT | Product website |
| icon_url | TEXT? | Icon image URL |
| launch_date | DATE | Launch date (default: today) |
| votes_count | INTEGER | Vote count (denormalized) |
| created_at | TIMESTAMPTZ | Created timestamp |

### `votes`
| Column | Type | Description |
|--------|------|-------------|
| id | BIGSERIAL | Primary key |
| product_id | BIGINT | FK → products.id |
| visitor_id | VARCHAR(64) | Hashed anonymous visitor ID |
| created_at | TIMESTAMPTZ | Vote timestamp |
| UNIQUE(product_id, visitor_id) | Constraint | One vote per visitor per product |

## Atomic Voting

Voting is handled by the `vote_for_product` Supabase RPC function:

1. Attempts `INSERT` into `votes` (ignores with `ON CONFLICT DO NOTHING` if duplicate)
2. On success, increments `products.votes_count`
3. Returns JSON: `{ success: bool, new_count: int }`

This eliminates race conditions without table-level locks.

## Visitor Privacy

Visitor IDs are generated using a three-layer strategy (MVP uses layers 1 + 3):
1. **localStorage UUID** — persistent across sessions
2. **IP suffix** — collected server-side (future enhancement)
3. **SHA-256 hash** — of (salt + UUID), stored as first 16 hex chars

No personal information is ever stored. No cookies beyond localStorage.

## Known Limitations (MVP)

- No authentication (anonymous only)
- No cancel-vote functionality
- No Cloudflare Turnstile integration (slot prepared for future)
- No moderation or review process
- No search or filtering beyond date
- No real-time updates (page refresh needed)

## Future Enhancements

- User accounts and profiles
- Comments and discussions
- Product galleries / screenshots
- Categories and tags
- Email notifications for launches
- Social sharing
- Weekly / monthly rankings

---

Built with ❤️ as a ProductHunt MVP experiment.
