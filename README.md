# 🏆 Class Superlatives — 2026BA Yearbook Voting

Students vote for classmates across 23 superlative categories. Admins see every vote per voter and live tallies per category.

**No external database needed** — uses SQLite (a local file). Students and categories are hardcoded.

---

## Quick Start (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Create your `.env.local`
```bash
cp .env.example .env.local
```
Then open `.env.local` and add a real `NEXTAUTH_SECRET`:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Set up the database & seed
```bash
npm run db:push    # creates dev.db with the schema
npm run db:seed    # creates the admin account
```

### 4. Run
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000)

**Admin login:** `admin@school.edu` / `admin123` — change after first login!

---

## Deploy to Railway

Railway supports SQLite via a persistent volume. Here's how:

### Step 1 — Push to GitHub
```bash
git init && git add . && git commit -m "Initial commit"
gh repo create superlatives-app --public --push
```

### Step 2 — Create Railway project
1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**
2. Select your repository

### Step 3 — Add a volume for SQLite persistence
1. In your Railway service → **Volumes** tab → **Add Volume**
2. Set the **Mount Path** to `/app/prisma` (this is where `dev.db` lives)

### Step 4 — Set environment variables
In Railway → **Variables**:
```
DATABASE_URL=file:/app/prisma/prod.db
NEXTAUTH_SECRET=<run: openssl rand -base64 32>
NEXTAUTH_URL=https://<your-app>.up.railway.app
```

### Step 5 — Deploy
Railway auto-deploys. The `railway.json` config pushes the schema and seeds the admin on every startup.

---

## Project Structure

```
├── lib/data.ts              # ← Hardcoded 126 students + 23 categories
├── lib/auth.ts              # NextAuth config
├── lib/prisma.ts            # Prisma client
├── prisma/
│   ├── schema.prisma        # SQLite schema (User + Vote only)
│   └── seed.ts              # Creates admin account
├── app/
│   ├── page.tsx             # Login / Register
│   ├── vote/page.tsx        # Student voting page
│   ├── admin/page.tsx       # Admin dashboard
│   └── api/
│       ├── auth/            # NextAuth
│       ├── register/        # Student registration
│       ├── votes/           # Cast / remove votes
│       ├── students/        # Returns hardcoded list
│       ├── categories/      # Returns hardcoded list
│       └── admin/
│           ├── votes/       # All votes per voter
│           └── results/     # Tallies per category
└── railway.json             # Railway deployment config
```

## Adding More Students or Categories

Edit `lib/data.ts` — the `STUDENTS` and `CATEGORIES` arrays are plain TypeScript. No database changes needed.
