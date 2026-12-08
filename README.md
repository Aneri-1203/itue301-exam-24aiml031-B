# SwiftParcel Courier Booking & Tracking System

## Examination Details
- **University / Institute:** CHARUSAT — Chandubhai S. Patel Institute of Technology (CSPIT)
- **Subject:** ITUE301 – Advanced Web Development Frameworks (Open-Book Practical Examination)
- **Set:** A
- **Roll Number:** 24AIML031
- **Batch:** B
- **Date:** 08/12/2026

## Project Overview
SwiftParcel is a full-stack courier booking and parcel tracking platform built with the MERN stack. Customers can authenticate, browse operational courier hubs, book standard or express parcels with server-verified pricing, filter and track their shipments, and cancel active bookings. Operations agents can manage hub operational availability and advance parcel delivery statuses along a strict sequential workflow.

## Technology Stack
- **Frontend:** React, Vite, React Router (`react-router-dom`)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Community Server, Mongoose
- **Authentication & Security:** `jsonwebtoken` (1-hour expiry), `bcrypt`, `cors`, `dotenv`
- **Caching:** `node-cache` (60-second TTL)
- **Asynchronous Processing:** Node.js `EventEmitter`

## Main Features
- Role-based JWT authentication (`customer` and `agent`) with `bcrypt` password hashing and `localStorage` session persistence (never storing passwords).
- Public customer registration locked to `customer` role; separate safe CLI/DB provisioning for `agent` accounts.
- Server-authoritative parcel charge calculation and unique `SP-*` tracking ID generation.
- Operational hub validation (`isOperational`) preventing bookings from closed hubs.
- Owner-only cancellation restricted to `booked` parcels, updating frontend state without refetching the full list.
- Agent-only sequential parcel status progression (`booked → in-transit → out-for-delivery → delivered`) and hub availability toggling.
- Route-level lazy loading (`React.lazy` + `Suspense`) for `AgentPanel` producing a separate JavaScript bundle chunk.
- In-memory `node-cache` (`hubs:all`, 60s TTL, `X-Cache: MISS/HIT`) with instant invalidation on hub updates.
- Non-blocking `EventEmitter` (`parcel-booked`) triggering a simulated 2-second SMS notification after HTTP `201` is returned.

## Folder Structure
```text
SwiftParcel/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── styles/
│   │   │   ├── NavBar.css
│   │   │   ├── Pages.css
│   │   │   └── ParcelCard.css
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   ├── cache.js
│   │   ├── seed.js
│   │   └── seedAgent.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Prerequisites
- **Node.js** (v18+ or v24+ verified) and **npm**
- **MongoDB Community Server** running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)
- **Git**

## MongoDB Installation / Setup
1. Install and start **MongoDB Community Server** locally so it listens on `localhost:27017` (verified via MongoDB Compass using `mongodb://127.0.0.1:27017/swiftparcel`).
2. *(Optional alternative)* If using **MongoDB Atlas**, create a cluster, whitelist your IP, and place the Atlas SRV connection string in `backend/.env` as `MONGO_URI`.

## Environment Configuration
Copy the `.env.example` templates into real `.env` files (never commit `.env` files):

- **`backend/.env`** (from `backend/.env.example`):
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
  JWT_SECRET=<your-strong-secret>
  PORT=5000
  ```
- **`frontend/.env`** (from `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5000/api/v1
  ```

## Backend Installation and Run Instructions
```bash
cd backend
npm install
npm run seed
node utils/seedAgent.js agent@swiftparcel.local <strong-password> "Operations Agent"
npm start
```
For development auto-reload: `npm run dev` (uses `nodemon`).

## Demo Credentials & Demo Seeding (Practical Demonstration)
Run the idempotent demo seeder once (or re-run safely anytime without duplicating records or deleting existing data):
```bash
cd backend
npm run seed:demo
```
This populates local MongoDB (`swiftparcel`) with **5 hubs** (4 operational, 1 non-operational), **8 demo accounts** (7 customers + 1 agent), and **24 realistic parcels** spread across recent days (**10 parcels** for `demo@swiftparcel.com` covering all 5 statuses, plus 14 parcels across the other 6 demo customers).

| Role | Name | Email | Password |
|---|---|---|---|
| Customer | SwiftParcel Demo Customer | `demo@swiftparcel.com` | `Demo@123` |
| Delivery Agent | SwiftParcel Demo Agent | `agent@swiftparcel.com` | `Agent@123` |
| Customer (x6) | Aarav, Priya, Rohan, Kavya, Vikram, Neha | `<first>.demo@swiftparcel.com` | `DemoUser@123` |

## Frontend Installation and Run Instructions
```bash
cd frontend
npm install
npm run dev
```
Production build & preview:
```bash
npm run build
npm run preview
```

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Registers a new user (`role` locked to `customer`, bcrypt-hashed password) |
| `POST` | `/api/v1/auth/login` | Public | Authenticates user and returns a 1-hour JWT (`{ id, role }`) |
| `GET` | `/api/v1/hubs` | Public | Lists all hubs (60s `node-cache` with `X-Cache: MISS`/`HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggles `isOperational` in MongoDB and invalidates `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validates payload & operational hub, calculates server charge, saves parcel, emits `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Returns logged-in customer's parcels sorted newest first (`originHubId` populated) |
| `GET` | `/api/v1/parcels` | Agent | Returns all parcels sorted newest first (`originHubId` and `customerId` populated) for AgentPanel |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancels a `booked` parcel belonging to the authenticated owner |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advances parcel along strict sequential `FLOW` |

## Authentication and Authorization
- Passwords are hashed with `bcrypt` (`10` salt rounds) and excluded by default (`select: false` on `Customer.password`).
- Login issues a signed JWT containing `{ id, role }` with `{ expiresIn: '1h' }` using `process.env.JWT_SECRET`.
- `authGuard` validates `Authorization: Bearer <token>` and returns `401` for missing, malformed, tampered, or expired tokens.
- `authorize(...roles)` enforces role-based access control (`403` when unauthorized).
- Public registration ignores any client-submitted `role` and always assigns `customer`; agents must be provisioned via `backend/utils/seedAgent.js` or directly in MongoDB.

## Parcel Charge Calculation
- The frontend (`BookParcelPage`) derives a live preview during render, while the backend (`parcelController.createParcel`) ignores any client-submitted `charge` and computes the authoritative fare on the server:
  ```js
  charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
  ```
- Example: A `2 kg` `express` parcel evaluates to `Math.round((50 + 20 * 2) * 1.5) = ₹135`.

## Status Transition Rules
Parcel statuses follow a strict forward-only pipeline defined by `FLOW`:
```text
booked → in-transit → out-for-delivery → delivered
```
- Only the immediate next index (`requestedIndex === currentIndex + 1`) is accepted (`PATCH /api/v1/parcels/:id/status`).
- Backward transitions, skipped states, updates on `cancelled` or `delivered` parcels, and invalid status strings are rejected with HTTP `400`.
- Customer cancellation (`PATCH /api/v1/parcels/:id/cancel`) is permitted only for the parcel owner (`403` otherwise) and only while `status === 'booked'` (`400` otherwise).

## Richardson Maturity Model
**Achieved Level:** **Level 2 (HTTP Verbs & Status Codes)**

The SwiftParcel API organizes entities into distinct resource URIs (`/auth`, `/hubs`, `/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It remains at Level 2 rather than Level 3 because JSON responses do not embed HATEOAS hypermedia links (`_links`) for dynamic state-driven action discovery.

## Bundle-Size Comparison (Task 2 — Lazy Loading)

| Build Configuration | Main JS Bundle (`index-*.js`) | Main JS Gzip | Separate Route Chunk |
|---|---|---|---|
| Baseline (Before `React.lazy` on `AgentPanel`) | `280.31 kB` (`dist/assets/index-D6yf2ZTg.js`) | `87.17 kB` | None |
| Final (After `React.lazy` + `Suspense` on `AgentPanel`) | `276.00 kB` (`dist/assets/index-Cwfn__tK.js`) | `86.95 kB` | `6.38 kB` (`dist/assets/AgentPanel-CJ-sbc0w.js`, gzip `1.98 kB`) |

> Measured with `vite build` (`vite v8.4.2`). Lazy-loading `AgentPanel` removes `6.38 kB` from the initial bundle (`-4.31 kB` net reduction after Vite's async loader) and defers downloading `AgentPanel-CJ-sbc0w.js` until `/agent` is opened.

## Cache MISS / HIT Response-Time Table (Task 5 — Postman)

| Request | Attempt 1 | Attempt 2 | Attempt 3 | Average |
|---|---:|---:|---:|---:|
| MISS | _Pending (Postman)_ | _Pending (Postman)_ | _Pending (Postman)_ | _Pending_ |
| HIT | _Pending (Postman)_ | _Pending (Postman)_ | _Pending (Postman)_ | _Pending_ |

## Cache Performance Interpretation
`HIT` requests serve the `hubs:all` payload directly from in-memory `NodeCache`, avoiding MongoDB network round-trips, query execution, and Mongoose serialization overhead present on `MISS` requests.

## EventEmitter Asynchronous Processing
- `backend/events/parcelEvents.js` exports a single shared instance of `ParcelEventEmitter extends EventEmitter`.
- `backend/listeners/notificationListener.js` registers the `parcel-booked` listener once at server startup (`registerNotificationListeners()`), logs `[NOTIFY] start <timestamp>`, simulates a `2000 ms` SMS delay via `setTimeout`, and logs `[NOTIFY] done <timestamp>` inside `try/catch` guards so listener errors never crash Express.
- `POST /api/v1/parcels` emits `parcel-booked` with `{ trackingId, destinationCity, customerEmail }` and returns HTTP `201` immediately without awaiting the 2-second notification, so `requestLogger` records `POST /api/v1/parcels 201` before `[NOTIFY] done`.

## Scaling Analysis (Multi-Instance Architecture)
When SwiftParcel scales horizontally to three backend instances behind a load balancer, each Node.js process maintains its own isolated in-memory `node-cache`, so updating a hub on one instance leaves stale `hubs:all` data on the other two instances until their 60-second TTL expires. Similarly, an in-process `EventEmitter` only dispatches events inside the single process that emitted them and cannot trigger listeners across separate instances. Replacing local `node-cache` with a shared **Redis** cache ensures consistent cache reads and immediate global invalidation across all instances, while using a distributed message broker/queue (**RabbitMQ**, **Kafka**, or **Redis-based queues**) guarantees reliable cross-instance background notification processing. Externalizing both caching and asynchronous messaging keeps every backend instance **stateless**, allowing the load balancer to route requests freely and scale instances independently.

## Testing Summary
- **Frontend Build & Lint:** `npm run lint` (`0` errors, `2` Fast Refresh warnings in `AuthContext.jsx`) and `npm run build` (`vite build` succeeded in `153ms`, generating `AgentPanel-BnTOQGwk.js` separately).
- **Frontend Component & Route Checks:** Verified `ParcelCard` (6 fields, status colors, `EXPRESS` badge, conditional `Cancel Parcel`), `ProtectedRoute`, `NavBar`, `AuthContext`, and `BookParcelPage` render-derived charge via Vite SSR.
- **Backend & Database Integration (`127.0.0.1/swiftparcel`):**
  - Verified all 8 REST endpoints, JWT signing/verification (`1h` expiry, `401` on missing/invalid/expired/wrong-secret), `bcrypt` hashing, RBAC (`403`), schema validations (`400`, `409`), `originHubId` population, sorting, server-side charge (`₹135` / `₹110`), owner cancellation, and sequential status transitions.
  - Verified `node-cache` (`X-Cache: MISS` `3.71–4.23 ms` vs `X-Cache: HIT` `0.58 ms`, `60s` TTL, and invalidation on `PATCH /api/v1/hubs/:id`).
  - Verified `EventEmitter` non-blocking 2-second SMS simulation (`POST /api/v1/parcels 201 5.42 ms` logged before `[NOTIFY] done` ~2 seconds later) and safe listener error handling (`[NOTIFY ERROR]`).
  - Verified **backend restart persistence**: stopped server process #1 after booking/updating/cancelling parcels, started server process #2 against `swiftparcel`, and confirmed all customer and parcel records persisted in MongoDB.
- **Pending Manual Verification / Evidence:** Live Chrome DevTools Slow 3G network screenshots (`AgentPanel` lazy loading) and Postman 3× `MISS`/`HIT` timing measurements remain for manual capture on the host machine.

## GitHub Repository
- **Repository URL:** https://github.com/Aneri-1203/itue301-exam-24aiml031-B
