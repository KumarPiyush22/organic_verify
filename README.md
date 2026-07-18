# Organic Verify — Organic Verification Logs for Peri-Urban Farms

A working full-stack app: farmers log daily field activity, a rule-based AI
engine checks it against organic standards and produces a compliance score,
and verified farmers sell direct to customers in a built-in marketplace.
Includes a government schemes tab and an AI farming assistant chat.

**Stack:** Node.js + Express API, SQLite database (file-based, zero setup),
plain HTML/CSS/JS frontend served by the same server — so it deploys as a
single service with one URL.

## What's actually implemented

- Farmer & customer registration/login (JWT auth, bcrypt password hashing)
- Daily organic verification log with a rule-based AI checker that flags
  banned inputs (urea, synthetic pesticides, etc.), rewards recognized
  organic practices, checks for missing photo/bill evidence, and produces a
  0–100 compliance score + rolling farmer verification status
- Marketplace: farmers list products, customers browse/search and order
  (cash-on-delivery style order flow — no live payment gateway wired in)
- Government schemes tab with real scheme names/links (PKVY, PM-KISAN, RKVY,
  KCC, National Mission on Natural Farming) — informational, not official data
- AI assistant chat (keyword-based canned advice engine)
- Admin view of all farmers ranked by verification score

**Simplified on purpose (clearly marked in code, easy to extend):**
- The "AI" is a transparent rule engine, not a trained model — see
  `backend/ai-engine.js`. Swap in a real vision model or an LLM call there
  when you're ready (there's a comment showing exactly where).
- No real payment gateway (Razorpay) or SMS/push notifications wired in yet.
- Photos/bills are recorded as yes/no flags, not actual file uploads, to
  keep the demo self-contained. `multer` is already a dependency if you want
  to add real file uploads.

## Run it locally

```bash
cd backend
npm install
node seed.js        # creates the demo admin account
node server.js       # starts the app on http://localhost:3000
```

Open **http://localhost:3000** — that's the landing page, with the whole
app behind it (register, dashboard, marketplace, admin).

- Demo admin login: `admin@organicverify.dev` / `admin123`
- Register your own farmer and customer accounts to try the full flow.

## Project structure

```
organic-verify/
├── backend/
│   ├── server.js        # Express app entry point, serves API + frontend
│   ├── db.js             # SQLite schema
│   ├── ai-engine.js       # Rule-based verification + assistant logic
│   ├── seed.js            # Creates the demo admin account
│   ├── routes/             # auth, farmers, logs, products, orders, schemes, ai, reviews
│   └── middleware/auth.js  # JWT auth
└── frontend/
    ├── index.html         # Landing page
    ├── register.html / login.html
    ├── dashboard.html      # Farmer app (logs, products, orders, schemes, AI chat)
    ├── marketplace.html    # Public customer marketplace
    ├── admin.html
    ├── css/style.css
    └── js/api.js
```

## Deploy it and get a shareable link

I can't publish this to the internet directly from this sandbox (no outbound
network access to hosting providers). But it deploys in about 5 minutes on a
free host. Two easy options:

### Option A — Render.com (recommended, free tier)

1. Create a GitHub repo and push this `organic-verify` folder to it.
2. Go to [render.com](https://render.com) → sign up/log in → **New +** →
   **Web Service** → connect your GitHub repo.
3. Configure:
   - **Root directory:** leave blank (repo root)
   - **Build command:** `cd backend && npm install`
   - **Start command:** `cd backend && node server.js`
   - **Instance type:** Free
4. Add an environment variable: `JWT_SECRET` = any long random string.
5. Click **Create Web Service**. After the build finishes, Render gives you
   a public URL like `https://organic-verify.onrender.com` — that's your
   shareable link.
6. Once it's live, open a shell tab on Render (or SSH) and run
   `node seed.js` once to create the admin account (or just register a
   farmer/customer directly on the live site — that works immediately).

**Note on data persistence:** Render's free tier uses an ephemeral disk, so
the SQLite file resets on redeploys/restarts. That's fine for demos and
sharing a link with people to try it. For a persistent production app,
either add a Render persistent disk (paid) or swap SQLite for a managed
Postgres database (Render offers a free Postgres instance — ask me if you
want the code migrated to it).

### Option B — Railway.app

1. Push the code to GitHub (same as above).
2. [railway.app](https://railway.app) → **New Project** → **Deploy from
   GitHub repo**.
3. Set **Start command:** `cd backend && npm install && node server.js`
4. Add environment variable `JWT_SECRET`.
5. Railway assigns a public `*.up.railway.app` URL automatically — that's
   your link. Railway's free trial includes a small persistent volume if you
   want the SQLite data to survive restarts (attach it to `backend/data`).

### Before sharing the link

- Change `JWT_SECRET` to something random on whatever host you use (never
  reuse the default from `.env.example`).
- Re-run `node seed.js` (or register a fresh admin) on the live instance —
  local test data won't carry over.

## Extending toward the full original vision

The original spec also called for: real computer-vision crop/photo
verification, an LLM-backed AI assistant (swap `ai-engine.js`'s
`assistantReply` for an OpenAI/Claude API call), Razorpay/UPI payments,
Google Maps-based farm location picking, and push/SMS notifications. The
codebase is structured (separate routes, a single AI engine module) so each
of these can be dropped in without restructuring the app — happy to build
any of them out next.
