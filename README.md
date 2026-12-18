# Rasoi Express

Cloud-kitchen ordering app.

| Part | Folder | Tech |
|---|---|---|
| Customer website | `/` (`src/`, `public/`) | React + Vite |
| Admin panel (kitchen staff) | `admin/` | React + Vite |
| Backend API | `backend/` | FastAPI + SQLAlchemy, PostgreSQL (SQLite for local dev) |

The admin panel lets you manage **orders, the menu (with photo upload) and the website text** without touching code.

## Quick start (local, no Docker)

**1. Backend** – http://localhost:8000 (API docs at `/docs`)
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env        # then set ADMIN_PASSWORD and JWT_SECRET (and for local dev: DATABASE_URL=sqlite:///./rasoi.db, remove ENVIRONMENT=production)
uvicorn app.main:app --reload
```
The first start creates the tables and seeds the starter menu and its photos.

**2. Admin panel** – http://localhost:5174
```bash
cd admin
npm install
npm run dev                 # /api and /media are proxied to localhost:8000
```
Sign in with `ADMIN_PASSWORD`.

**3. Customer website** – http://localhost:5173
```bash
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm install
npm run dev
```
If `VITE_API_URL` is empty or the API is down, the site falls back to `public/data/rasoi-data.json`, so it never shows a blank page.

## Run with Docker (PostgreSQL + API + admin panel)
```bash
cp backend/.env.example backend/.env     # set ADMIN_PASSWORD, JWT_SECRET, CORS_ORIGINS
docker compose up --build
```
- API: http://localhost:8000  ·  Admin panel: http://localhost:8000/admin/
- Database and uploaded photos live in the `pgdata` and `uploads` volumes.
- Build the customer website with `VITE_API_URL=https://your-api-domain npm run build` and host `dist/` on Netlify/Vercel/any static host. Add that domain to `CORS_ORIGINS`.

To serve the admin panel from FastAPI without Docker: `cd admin && npm run build` (the backend serves `admin/dist` at `/admin/`).

## What the admin panel does
- **Dashboard** – today's orders and revenue, open orders, last-7-days chart, best sellers.
- **Orders** – live list (auto-refreshes every 20 s), search by code/name/phone, filter by status, update status / payment / delivery person / ETA, delete. Customers see status, rider and ETA on the *Orders* tab of the website.
- **Menu** – add, edit, delete dishes; upload photos (JPG/PNG/WebP up to 3 MB); switch availability on/off (sold-out dishes disappear from the website and cannot be ordered); choose which dishes appear under "Our favourites"; sort order.
- **Website** – edit brand, tagline, contact numbers, WhatsApp number that receives orders, home banner text, benefit chips, highlight strip, order options and payment methods. "Reset to default" restores the original text.

## API overview
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/menu` | – | Menu + website content (same shape as `rasoi-data.json`) |
| POST | `/api/orders` | – | Place order (prices recalculated on the server, rate-limited) |
| GET | `/api/orders/{code}?phone=` | code + phone | Customer order tracking |
| POST | `/api/admin/login` | password | Returns admin JWT |
| GET | `/api/admin/stats` | admin | Dashboard numbers |
| GET/POST/PATCH/DELETE | `/api/admin/dishes[/id]` | admin | Menu CRUD |
| POST | `/api/admin/dishes/{id}/image` | admin | Upload a dish photo |
| GET | `/api/admin/orders?status=&q=&limit=&offset=` | admin | List/search orders (`X-Total-Count` header) |
| GET/PATCH/DELETE | `/api/admin/orders/{id}` | admin | View / update / delete an order |
| GET | `/api/admin/settings` | admin | Editable website content |
| PUT/DELETE | `/api/admin/settings/{key}` | admin | Save / reset one content block |
| GET | `/media/...` | – | Dish photos |
| GET | `/health` | – | Health check |

## Tests
```bash
cd backend && pytest        # 20 tests: pricing, validation, auth, uploads, settings, stats, tracking
```

## Before going live
- Set `ENVIRONMENT=production`, a strong `ADMIN_PASSWORD` and `JWT_SECRET`, and `CORS_ORIGINS` to your real domains; serve everything over HTTPS (the API refuses to start in production with the default secrets).
- Uploaded photos are stored on disk (`UPLOAD_DIR`). On hosts with no persistent disk, mount a volume or move uploads to S3/Cloudinary.
- Add Alembic migrations before changing tables (tables are currently created on startup).
- The login rate limiter is in-memory per process; use Redis if you run several servers.
- Next features: phone-OTP customer login, Razorpay payments (verify webhooks on the server), multiple admin accounts, push/WhatsApp notifications.
