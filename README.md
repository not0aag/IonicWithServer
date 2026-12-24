# Harbor Market

Harbor Market is a full-stack neighborhood storefront. Shoppers browse a catalog, keep a cart, and place orders from an Ionic/Angular app. Store admins manage inventory through the same client. The API is a typed Express service with SQLite persistence, JWT auth, and OpenAPI docs.

The original repository shipped a small Express store API and a `frontend` gitlink with no `.gitmodules` file, so the Ionic source was missing from GitHub. This project rebuilds that storefront against the original domain: products, signup, and login.

## Architecture

```mermaid
flowchart LR
  subgraph client [Ionic Angular app]
    Shop[Shop and product detail]
    Cart[Persisted cart]
    Admin[Admin inventory]
    AuthUI[Login and signup]
  end

  subgraph api [Express API]
    Auth["/api/auth"]
    Products["/api/products"]
    Orders["/api/orders"]
    Docs["/api/docs"]
  end

  DB[(SQLite)]

  AuthUI --> Auth
  Shop --> Products
  Cart --> Orders
  Admin --> Products
  Auth --> DB
  Products --> DB
  Orders --> DB
```

## Prerequisites

- Node.js 22 or newer
- npm 10 or newer

## Quick start

```bash
npm install
npm run db:seed
npm run dev
```

Then open:

- Storefront: [http://localhost:8100](http://localhost:8100)
- API: [http://localhost:8887](http://localhost:8887)
- API docs: [http://localhost:8887/api/docs](http://localhost:8887/api/docs)

The API migrates and seeds an empty database on startup, so `npm install && npm run dev` is enough for a first run. `npm run db:seed` resets the catalog and demo users.

### Demo accounts

These credentials are for local development only.

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `Admin123!` |
| Shopper | `shopper` | `Shopper123!` |

## Environment variables

Copy `.env.example` to `backend/.env` if you want to override defaults.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8887` | API port, matching the original server |
| `DB_FILE` | `./data/store.sqlite` | SQLite file path |
| `JWT_SECRET` | `dev-only-change-me` | Token signing secret |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CORS_ORIGINS` | localhost Ionic/Angular ports | Allowed browser origins |
| `NODE_ENV` | `development` | Runtime mode |
| `LOG_LEVEL` | `info` | Pino log level |

Never commit a real `JWT_SECRET`.

## API overview

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Liveness check |
| `POST` | `/api/auth/signup` | Public | Create a shopper account and return a JWT |
| `POST` | `/api/auth/login` | Public | Log in and return a JWT |
| `GET` | `/api/auth/me` | Bearer | Current user |
| `POST` | `/api/signup` | Public | Original signup alias |
| `POST` | `/api/login` | Public | Original login alias |
| `GET` | `/api/products` | Public | List products; supports search, filters, sort, and pagination |
| `GET` | `/api/products/:id` | Public | Product detail |
| `POST` | `/api/products` | Admin | Create a product |
| `PUT` / `PATCH` | `/api/products/:id` | Admin | Update a product, including `price: 0` and `quantity: 0` |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |
| `GET` | `/api/categories` | Public | Category counts |
| `POST` | `/api/orders` | Bearer | Place an order from cart items |
| `GET` | `/api/orders` | Bearer | Current user's orders |

`GET /api/products` returns a plain array when no paging or filter params are sent, which keeps the original list shape. The Ionic app always requests `{ data, page, limit, total }`.

Errors use a consistent shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Validation failed", "details": [] } }
```

## Frontend

The rebuilt client is an Ionic 9 + Angular standalone app with Capacitor.

- Login and signup with reactive forms, inline validation, and a password visibility toggle
- Product grid with search, category chips, sorting, price filters, pull-to-refresh, and infinite scroll
- Product detail with stock state, quantity stepper, and add to cart
- Cart persisted with Capacitor Preferences
- Admin inventory screens, visible only to the `admin` role
- Account screen with order history, logout, and System/Light/Dark theme
- Offline banner via Capacitor Network, with cached product lists and details

### Browser

`npm run dev` starts the API and `ng serve` on port 8100. The app talks to `http://localhost:8887`.

### Android

```bash
npm run build -w frontend
cd frontend
npx cap add android
npx cap sync android
npx cap open android
```

The Android emulator cannot reach `localhost` on your machine. Point `environment.apiUrl` at `http://10.0.2.2:8887` and keep cleartext HTTP enabled for debug builds only.

## Offline behavior

The last unfiltered product list and visited product details are cached locally. When the device is offline, the app shows a banner and those cached screens. Cart edits stay local. Checkout and inventory writes are blocked until the network returns.

## Theming

Harbor Market uses a cedar-and-teal palette in `frontend/src/theme/variables.scss`. Theme preference is stored locally and can follow the system setting.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start API and storefront together |
| `npm run build` | Build API and production Ionic app |
| `npm test` | Backend coverage tests and frontend unit tests |
| `npm run lint` | Lint both workspaces |
| `npm run typecheck` | Typecheck both workspaces |
| `npm run db:migrate` | Create SQLite tables |
| `npm run db:seed` | Reset demo users and products |

## Testing

Backend tests use Vitest and Supertest against an in-memory SQLite database. They cover auth, password hashing, product CRUD, the zero-value update bug, search/filter/pagination, orders, health, and JSON 404s.

Frontend unit tests cover the auth service, HTTP interceptor, cart service, and product service.

## Project structure

```
backend/          Express API, SQLite, tests
frontend/         Ionic Angular storefront
.github/workflows CI pipeline
```

## Security notes

- Passwords are hashed with bcrypt and never returned by the API
- Product writes require an admin JWT
- Auth routes are rate-limited
- Helmet, JSON body limits, and configured CORS origins are enabled
- Change `JWT_SECRET` before any shared deployment

## Roadmap

- Refresh tokens
- Image uploads for admin-created products
- Native secure storage for JWTs
- End-to-end Playwright coverage in CI
